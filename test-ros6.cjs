const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const crypto=require('node:crypto').webcrypto
const script=['engine','art','review','platform','suite','app'].map(name=>{
 let js=fs.readFileSync('dist/'+name+'.js','utf8')
 if(name==='app')js=js.replace('\nrender()\nfunction recoveryNote','\nfunction recoveryNote')
 return js
}).join('\n')
const api=vm.runInNewContext(script+'\n;({defaults,preset,build,validate,restore,clean,parseRsc,wan,vlan,net,supportedModel,modelList,names,photo,labPackage,protection,canFast,device,wanPage,security,wireless,vpn,qos,ops,qrPage,labPage,productBanner,setState:v=>{s=v}})',
 {crypto,TextEncoder,structuredClone,btoa,atob,document:{querySelectorAll:()=>[],addEventListener(){},getElementById:()=>({addEventListener(){}})}})
let n=0
function check(name,fn){fn();n++;console.log('OK',name)}
const v6=(model='RB760iGS')=>({...api.defaults(model,'6'),ipv6Reviewed:true})
const invalid=(s,pattern)=>{assert.ok(api.validate(s).errors.some(x=>pattern.test(x.msg)),JSON.stringify(api.validate(s).errors));assert.throws(()=>api.build(s))}
const excluded=/\/routing table|routing-table=|default-route-tables=|@main|hw-offload=|\/system device-mode|\/system ntp client servers|\/interface (?:wifi|wireguard)|kind=cake|type=simple up-script|\/ipv6 settings/
function safeSyntax(s){const code=api.build(s);assert.match(code,/RouterOS 6\.49\.x/);assert.match(code,/expected RouterOS 6\.49\.x/);assert.doesNotMatch(code,excluded);return code}
check('v6 supported models and default v7',()=>{
 assert.equal(api.defaults().ros,'7')
 const models=api.modelList('6').map(([m])=>m)
 assert.equal(models.join(','),'RB760iGS,RB750Gr3,RB3011,RB4011,CCR2004')
 for(const m of models)safeSyntax(v6(m))
 for(const m of ['RB5009','hAP ax²','hAP ax³'])invalid(api.defaults(m,'6'),/không tương thích/)
})
check('IPv6 manual confirmation is mandatory and never exported to saved project',()=>{
 const s=api.defaults('RB760iGS','6')
 invalid(s,/IPv6/);s.ipv6Reviewed=true
 const code=safeSyntax(s);assert.match(code,/IPv6 is not modified/)
 assert.equal(api.clean(s).ipv6Reviewed,false)
 assert.equal(api.restore({format:'routerkit-3',project:s}).ipv6Reviewed,false)
})
check('single DHCP + IPv4 firewall + bridge + backup',()=>{
 const code=safeSyntax(v6());assert.match(code,/add interface=ether1 use-peer-dns=no add-default-route=yes default-route-distance=1 disabled=yes/)
 assert.match(code,/action=fasttrack-connection connection-state=established,related/)
 assert.match(code,/backup save/);assert.doesNotMatch(code,/scheduler add name="rk-restore"/)
 assert.ok(code.indexOf('expected RouterOS')<code.indexOf('/system backup save'))
 assert.ok(code.indexOf('chain=input action=drop')<code.indexOf('/ip dhcp-client enable'))
})
check('guard also emitted without backup',()=>{const s=v6();s.backup=false;const code=safeSyntax(s);assert.ok(code.indexOf('expected RouterOS')<code.indexOf('/system identity'))})
check('single static route no routing mark',()=>{
 const s=v6();Object.assign(s.wans[0],{type:'static',ip:'192.0.2.2/24',gateway:'192.0.2.1'})
 const code=safeSyntax(s);assert.match(code,/\/ip route add dst-address=0\.0\.0\.0\/0 gateway=192\.0\.2\.1 distance=1 check-gateway=ping/)
 assert.doesNotMatch(code,/routing-mark=/)
})
check('single PPPoE VLAN tag + password quoting',()=>{
 const s=v6();Object.assign(s.wans[0],{type:'pppoe',tag:'35',user:'lab',password:'Test-Only-Value'})
 const code=safeSyntax(s);assert.match(code,/interface vlan add name=isp1 interface=ether1 vlan-id=35/);assert.match(code,/gateway=pppoe1 distance=1/)
})
check('mixed Failover PPPoE and DHCP lease route script',()=>{
 const s=api.preset('6');s.ipv6Reviewed=true;Object.assign(s.wans[0],{user:'lab',password:'Test-Only-Value'})
 const code=safeSyntax(s);assert.match(code,/gateway=pppoe1 routing-mark=to_wan1 distance=1/)
 assert.match(code,/gateway=pppoe1 routing-mark=to_wan2 distance=2/)
 assert.match(code,/add interface=ether2 use-peer-dns=no add-default-route=no script=/)
 assert.match(code,/RK-DHCP-2/);assert.match(code,/routing-mark=to_wan2 distance=1 check-gateway=ping/)
 assert.doesNotMatch(code,/fasttrack-connection|per-connection-classifier/)
})
check('PCC ratio 3:1 in v6 and DHCP cleanup per WAN',()=>{
 const s=v6();s.mode='pcc';s.wans[0].mbps='300';s.wans.push(api.wan('ether2'))
 const code=safeSyntax(s);assert.equal((code.match(/per-connection-classifier=/g)||[]).length,4)
 assert.equal((code.match(/chain=output/g)||[]).length,2)
 assert.equal((code.match(/\/ip route remove \[find where comment=/g)||[]).length,2)
 assert.match(code,/routing-mark=to_wan1 distance=3 check-gateway=ping/)
 assert.doesNotMatch(code,/fasttrack-connection/)
})
check('four WAN PCC uses all marked tables',()=>{
 const s=v6('RB4011');s.mode='pcc';for(let i=2;i<=4;i++)s.wans.push(api.wan('ether'+i))
 const code=safeSyntax(s);for(let i=1;i<=4;i++)assert.match(code,new RegExp('routing-mark=to_wan'+i+' distance=1'))
})
check('VLAN trunk/access, DHCP, NAT, QoS and Netwatch',()=>{
 const s=v6();s.roles.ether3.type='trunk';s.roles.ether4={type:'access',id:'88'};s.vlans.push(api.vlan())
 s.qos='limit';s.watch.push({name:'test',host:'192.0.2.1',interval:'60'})
 s.forwards.push({name:'lab',protocol:'tcp',ext:'8443',ip:'192.168.88.5',int:'443',source:'192.0.2.5'})
 const code=safeSyntax(s);assert.match(code,/vlan-ids=88 tagged=bridge-lan,ether3 untagged=ether4/)
 assert.match(code,/\/queue simple add name=rk-total/);assert.match(code,/\/tool netwatch add host=192\.0\.2\.1/)
 assert.match(code,/action=dst-nat/);assert.match(code,/\/ip dhcp-server add name=dhcp1/)
})
check('IPv4 NTP uses v6 primary/secondary settings',()=>{
 const s=v6();s.ntp='192.0.2.10, 192.0.2.11';assert.match(safeSyntax(s),/primary-ntp=192\.0\.2\.10 secondary-ntp=192\.0\.2\.11/)
 s.ntp='pool.ntp.org';invalid(s,/NTP/);s.ntp='192.0.2.10, 192.0.2.11, 192.0.2.12';invalid(s,/NTP/)
})
check('L2TP IPsec server with FastTrack disabled',()=>{
 const s=v6();Object.assign(s,{l2tp:true,psk:'Test-Only-Value',vpnPass:'Test-Only-Value',vpnUser:'lab'})
 const code=safeSyntax(s);assert.match(code,/l2tp-server server set .*use-ipsec=required/);assert.doesNotMatch(code,/fasttrack-connection/)
})
check('v6 rejects unsupported features',()=>{
 for(const [patch,pattern] of [
  [{wg:true},/WireGuard/],[{bth:true},/Back to Home/],[{caps:true},/CAPsMAN/],[{wifi:true},/WiFi/],
  [{qos:'cake'},/CAKE/],[{health:true},/đệ quy/],[{mode:'ecmp'},/ECMP/],[{rollback:'10'},/tự khôi phục/],
  [{tunnels:[{name:'office',type:'l2tp',host:'lab.example.com',user:'lab',password:'Test',psk:'',port:'',ip:'',privateKey:'',key:''}]},/VPN client/],
  [{botToken:'example',chat:'1'},/Telegram/],
 ])invalid(Object.assign(v6(),patch),pattern)
 const s=v6();s.wans[0].type='lte';invalid(s,/LTE/)
})
check('version saved, restored and rejected if incompatible',()=>{
 assert.equal(api.restore({format:'routerkit-3',project:v6()}).ros,'6')
 const old=api.defaults();delete old.ros;delete old.ipv6Reviewed
 assert.equal(api.restore({format:'routerkit-2',project:old}).ros,'7')
 assert.throws(()=>api.restore({format:'routerkit-3',project:api.defaults('RB5009','6')}))
 assert.throws(()=>api.restore({format:'routerkit-3',project:{...v6(),ros:'9'}}))
})
check('import v6 export detects version, preserves compatible model and WAN',()=>{
 const s=v6();s.mode='pcc';s.wans.push(api.wan('ether2'))
 const imported=api.parseRsc(safeSyntax(s),'RB5009').state
 assert.equal(imported.ros,'6');assert.equal(imported.model,'RB760iGS');assert.equal(imported.wans.length,2);assert.equal(imported.ipv6Reviewed,false)
 assert.equal(api.parseRsc('# dec/15/2026 by RouterOS 6.49.18\n/system identity\nset name=LAB','RB4011','7').state.ros,'6')
 assert.equal(api.parseRsc('/system identity\nset name=LAB','RB4011','6').state.ros,'6')
})
check('v6 blocks v7 CHR package, keeps existing v7 output',()=>{
 assert.throws(()=>api.labPackage(v6()),/RouterOS 7/)
 const c=api.build(api.defaults());assert.match(c,/RouterOS 7\.20\+/);assert.match(c,/hw-offload=yes/);assert.match(c,/system ntp client servers add/)
})
check('UI exposes version and only compatible hardware',()=>{
 api.setState(v6());let html=api.device()
 assert.match(html,/data-p="ros"/);assert.match(html,/value="6" selected/);assert.doesNotMatch(html,/value="RB5009"|value="hAP ax/)
 assert.doesNotMatch(api.productBanner(),/choose:RB5009|choose:hAP ax/)
 assert.doesNotMatch(html,/data-p="rollback"/)
})
check('UI restricts legacy controls and shows IPv6 confirmation',()=>{
 api.setState(v6())
 const wan=api.wanPage();assert.doesNotMatch(wan,/value="ecmp"|value="lte"|data-p="health"/)
 assert.match(api.security(),/data-p="ipv6Reviewed"/);assert.doesNotMatch(api.security(),/data-p="ipv6"/)
 assert.doesNotMatch(api.vpn(),/data-p="wg"|data-p="bth"|add:tunnels/)
 assert.match(api.vpn(),/data-p="l2tp"/);assert.doesNotMatch(api.wireless(),/data-p="caps"/)
 assert.doesNotMatch(api.qos(),/value="cake"/);assert.doesNotMatch(api.ops(),/data-p="botToken"/)
 assert.doesNotMatch(api.qrPage(),/qrMode/);assert.doesNotMatch(api.labPage(),/suite:labfile/)
 api.setState(api.defaults());assert.match(api.device(),/value="7" selected/);assert.match(api.wanPage(),/value="ecmp"/);assert.match(api.vpn(),/data-p="wg"/)
})
check('RB3011 has ten Gigabit Ethernet and one SFP, supports v6 and v7',()=>{
 const expected=Array.from({length:10},(_,i)=>'ether'+(i+1)).concat('sfp1').join(',')
 assert.equal(api.names('RB3011').join(','),expected)
 for(const ros of ['6','7']){
  assert.ok(api.supportedModel('RB3011',ros))
  const s=api.defaults('RB3011',ros);s.ipv6Reviewed=true
  assert.equal(Object.keys(s.roles).join(','),expected)
  const code=api.build(s)
  assert.match(code,/MikroTik RB3011UiAS-RM/)
  assert.match(code,/interface=ether10 ingress-filtering=yes hw=no/)
  assert.match(code,/interface=sfp1 ingress-filtering=yes hw=no/)
  assert.doesNotMatch(code,/interface=sfp-sfpplus1|poe-out=/)
  assert.ok(api.validate(s).warnings.some(x=>/RB3011.*CPU/.test(x.msg)))
  s.wans[0].port='sfp1'
  s.vlans.push(api.vlan());s.roles.ether2.type='trunk'
  s.roles.ether6={type:'access',id:'88'}
  const vlanCode=api.build(s)
  assert.match(vlanCode,/add interface=sfp1 use-peer-dns=no/)
  assert.match(vlanCode,/interface=ether6 ingress-filtering=yes hw=no pvid=88/)
  assert.doesNotMatch(vlanCode,/bridge=bridge-lan interface=sfp1 /)
  const imported=api.parseRsc('# model = RB3011UiAS-RM\n# dec/17/2026 by RouterOS '+(ros==='6'?'6.49.18':'7.20.8')+'\n/system identity\nset name=LAB','RB5009').state
  assert.equal(imported.model,'RB3011');assert.equal(imported.ros,ros)
  assert.equal(api.restore({format:'routerkit-3',project:s}).model,'RB3011')
  api.setState(s)
  assert.match(api.device(),/value="RB3011" selected/)
  assert.match(api.device(),/RB3011.*PoE-out/)
  assert.match(api.productBanner(),/choose:RB3011/)
  assert.equal(api.photo('RB3011',0),'routers/rb30110.webp')
  for(let i=0;i<2;i++)assert.ok(fs.readFileSync('dist/'+api.photo('RB3011',i)).subarray(8,12).equals(Buffer.from('WEBP')))
 }
})
console.log(n+' RouterOS 6 compatibility checks passed (static generator and UI markup; not a live router test)')
