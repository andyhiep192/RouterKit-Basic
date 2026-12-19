const assert=require('node:assert/strict')
const plan=require('./dist/dray.js'),A=plan.advanced
const models=Object.keys(A.profiles).filter(m=>!A.profiles[m].modern)
const data={
 vlan0_mode:'set',vlan0_slot:'1',vlan0_vid:'20',vlan0_lan:'2',vlan0_gateway:'192.168.20.1',vlan0_bits:'24',
 fw0_mode:'set',fw0_set:'2',fw0_rule:'1',fw0_dir:'2',fw0_from:'2',fw0_to:'1',fw0_action:'1',fw0_log:'1',
 nat0_mode:'set',nat0_slot:'1',nat0_name:'svc1',nat0_proto:'tcp',nat0_pub:'8443',nat0_pri:'443',nat0_wan:'2',nat0_host:'192.168.1.10',nat0_sourceType:'0',nat0_source:'1',nat0_alias:'1',
 vpn0_mode:'set',vpn0_slot:'1',vpn0_name:'branch1',vpn0_peer:'198.51.100.2',vpn0_local:'192.168.1.0',vpn0_localBits:'24',vpn0_remote:'192.168.100.0',vpn0_bits:'24',vpn0_key:'SampleTestKey-NotReal-2026',
 qos0_mode:'set',qos0_wan:'2',qos0_direction:'3',qos0_down:'90000',qos0_up:'45000',qos0_r1:'40',qos0_r2:'30',qos0_r3:'20',qos0_classHost:'192.168.1.10',qos0_class:'2',qos0_service:'7'
}
for(const m of models){
 const p=A.profiles[m],g=c=>plan.compile(m,c),v={...data,vlan0_trunk:String(p.ports[1])},code=g(v)
 assert.equal(g({}),'')
 assert.match(code,new RegExp('vlan group 1 set p'+p.ports[1]))
 assert.match(code,/vlan vid 1 20\nvlan tagged 1 on/)
 if(p.legacy2926){
  assert.doesNotMatch(code,/ipf rule|srv nat portmap add/)
  const checks=A.compile(m,v).checks.join('\n')
  assert.match(checks,/Firewall Web UI/)
  assert.match(checks,/NAT Web UI/)
  assert.match(checks,/Source IP Object 1/)
 }else{
  assert.match(code,/ipf rule 2 1 -D 2 -I "e LAN2" -O "e LAN1" -F "1 1"/)
  assert.match(code,/srv nat portmap add 1 svc1 tcp 8443 0 1 192\.168\.1\.10 443 wan2 1/)
 }
 assert.match(code,/vpn setup 1 branch1 ipsec_out 198\.51\.100\.2 SampleTestKey-NotReal-2026 192\.168\.100\.0 255\.255\.255\.0\nvpn option 1 ena=off\nvpn l2lset 1 pfs on/)
 if(p.legacy2926){
  assert.doesNotMatch(code,/qos setup/)
  assert.match(A.compile(m,v).checks.join('\n'),/QoS WAN2.*Web UI/)
  const wan1=g({...v,qos0_wan:'1'})
  assert.match(wan1,/qos setup -m 3 -i 90000 -o 45000 -r 1:40 -r 2:30 -r 3:20/)
  assert.doesNotMatch(wan1,/qos setup -W/)
  assert.throws(()=>g({...v,nat0_alias:'9'}))
  assert.throws(()=>g({...v,nat0_sourceType:'1'}))
 }else assert.match(code,/qos setup -W 2 -m 3 -i 90000 -o 45000 -r 1:40 -r 2:30 -r 3:20/)
 assert.match(code,/qos class -c 2 -a -m 1 -l 192\.168\.1\.10 -s 7/)
 assert.equal(A.compile(m,v).checks.length,p.legacy2926?7:6)
 assert.ok(!A.maskCLI(code).includes(v.vpn0_key))
 assert.match(A.maskCLI(code),/ipsec_out 198\.51\.100\.2 ••••••/)
 assert.ok(!A.compile(m,v).checks.join('').includes(v.vpn0_key))
 for(const patch of [
  {vlan0_vid:'4095'},{vlan0_slot:'0'},{vlan0_trunk:String(p.ports[0])},{vlan0_gateway:'192.168.20.0'},
  {fw0_set:'1'},{fw0_from:'1'},{fw0_dir:'1',fw0_action:'0'},
  {nat0_slot:p.nat+1},{nat0_wan:p.natWan+1},{nat0_source:'0'},{nat0_name:'x\nreboot'},{nat0_pub:65536},
  {vpn0_key:'weak'},{vpn0_key:'test\n'},{vpn0_remote:'192.168.1.0'},{vpn0_slot:p.vpn+1},
  {qos0_down:'100001'},{qos0_r1:'60'},{qos0_classHost:'invalid'},
  {vlan1_mode:'set',vlan1_slot:'1',vlan1_vid:'20',vlan1_lan:'2'},
  {lan:'yes',router:'192.168.20.254',bits:'24',pool:'off'},
 ])assert.throws(()=>g({...v,...patch}))
 const lan={lan:'yes',router:'192.168.1.1',bits:'24',pool:'off'}
 assert.match(g({...v,...lan}),/ip nmask 255\.255\.255\.0\nip addr 192\.168\.1\.1$/)
}
assert.throws(()=>plan.compile('2865',{...data,qos0_wan:'1'}),/DSL/)
for(const [name,size,want] of [['backup.cfg',32,true],['BACKUP.CFG',16,true],['backup.txt',32,false],['fake.cfg',0,false],['../bad.cfg',20,false],['large.cfg',33554433,false]])assert.equal(A.safeFilename(name,size),want)
for(const m of ['2928be','2136ax']){
 const v={...data,nat0_sourceIp:'198.51.100.5',type0:'dhcp',type1:'dhcp',lb:'ip',combo:'3',vlan0_trunk:String(A.profiles[m].ports[1]),qos0_down:'900000'}
 const result=A.compile(m,v);assert.equal(plan.compile(m,v),'');assert.equal(result.commands.length,0);assert.equal(result.checks.length,8)
 for(const marker of ['WAN Connections','VLAN List','IP Filters','Port Forwarding','Site-to-Site VPN','QoS Setup','198.51.100.5'])assert.ok(result.checks.join(' ').includes(marker))
 assert.ok(!result.checks.join(' ').includes(v.vpn0_key));assert.throws(()=>A.compile(m,{...v,nat0_sourceIp:''}));assert.throws(()=>A.compile(m,{...v,vlan0_vid:'4095'}));assert.throws(()=>A.compile(m,{...v,qos0_down:'10000001'}));assert.throws(()=>A.compile(m,{...v,fw0_dir:'1',fw0_action:'0'}));
 assert.match(result.checks.join(' '),m==='2928be'?/WAN3 \(P3 RJ45\)/:/WAN2 \(P1\)/)
}
assert.ok(!A.profiles['2926ac'])
console.log('7 legacy + 2 DrayOS5 advanced profiles + invalid inputs, masking, CFG filename tests passed')
