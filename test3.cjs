const assert=require('node:assert/strict'),vm=require('vm'),fs=require('fs')
const db=new Map()
const api=vm.runInNewContext(['engine','review','platform','suite'].map(x=>fs.readFileSync('dist/'+x+'.js','utf8')).join('\n')+
 ';let s=defaults();({s,wan,defaults,preset,build,validate,pccShares,simulatePlan,reviewCopy,inspectRsc,compareRsc,saveBranch,profiles,importCatalog,validatedProfiles,newWG,phoneConfig,makeQR,labPackage,deriveWG,digest,readReport,rkKey,restore})',
 {TextEncoder,crypto:require('node:crypto').webcrypto,btoa,atob,structuredClone,localStorage:{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)},document:{addEventListener(){}},qrcode:require('./dist/vendor/qrcode.js')})
const {s,wan,build,validate,pccShares,simulatePlan,reviewCopy,inspectRsc,compareRsc,saveBranch,profiles,importCatalog,validatedProfiles,newWG,phoneConfig,makeQR,labPackage,deriveWG,digest,readReport,rkKey,restore}=api
let count=0
function check(name,cb){cb();count++;console.log('OK',name)}
const dual=()=>{let t=api.preset();Object.assign(t.wans[0],{user:'lab',password:'OnlyTest!334',mbps:'300'});t.mode='pcc';t.health=true;return t}
check('v2 migration',()=>{let t=dual();delete t.wans[0].mbps;assert.equal(restore({format:'routerkit-2',project:t}).wans[0].mbps,'100')})
check('weighted PCC 3 to 1',()=>{const r=build(dual());assert.equal((r.match(/per-connection-classifier=.*wan1_conn/g)||[]).length,3);assert.match(r,/ports:4\/3 .*wan2_conn/);assert.doesNotMatch(r,/fasttrack-connection/)})
check('all WANs have shares, max 32',()=>{const a=pccShares([100000,1,7,5009].map(mbps=>({mbps})));assert.ok(a.every(x=>x>0)&&a.reduce((x,y)=>x+y)<=32)})
check('recursive egress in main and two tables',()=>{const r=build(dual());assert.equal((r.match(/check-gateway=ping target-scope=11/g)||[]).length,12);assert.match(r,/gateway=9.9.9.9@main/);assert.match(r,/gateway-address/);assert.match(r,/gateway=pppoe1 comment=RK-PROBE-1/)})
check('duplicate, private and DNS probe guards',()=>{for(const x of ['9.9.9.9','192.168.2.1','1.1.1.1','not-an-ip']){let t=dual();t.wans[1].probeA=x;assert.throws(()=>build(t))}})
check('simulated primary, backup and outage',()=>{let t=dual();assert.equal(simulatePlan(t,[true,true]).join(),'75,25');assert.equal(simulatePlan(t,[false,true]).join(),'0,100');assert.equal(simulatePlan(t,[false,false]).join(),'0,0');t.mode='fail';assert.equal(simulatePlan(t,[true,true]).join(),'100,0');t.mode='ecmp';assert.equal(simulatePlan(t,[true,true]).join(),'50,50')})
check('rsc multiline overlap',()=>{const r=inspectRsc('/ip address\nadd address=172.16.99.1/24 \\\n  interface=bridge\nadd address=172.16.99.2/25 interface=ether2');assert.ok(r.findings.some(f=>f.line===4&&f.title.includes('chồng')))})
check('redaction of generated backups, SNMP, password, notifications',()=>{let t=dual();Object.assign(t,{admin:'OnlyTest!550',snmp:true,community:'OnlyTest9748921',botToken:'12345678:OnlyTest12345678912345',chat:'678',watch:[{host:'8.8.8.8',interval:'60',name:'check'}]});const r=reviewCopy(t);assert.ok(!r.includes('OnlyTest')&&!r.includes(rkKey));assert.ok(!inspectRsc(r).findings.some(x=>x.title.includes('bí mật')))})
check('RSC normalized and secrets ignored',()=>{const r=compareRsc('/ppp secret add password="secret1" name=l','/ppp/secret add name=l password="secret2"');assert.equal(r.changes.length,0);assert.doesNotMatch(JSON.stringify(compareRsc('/ip dns set servers=1.1.1.1','/interface wireguard add private-key="KEYVALUE"')),/KEYVALUE/)})
check('firewall order and parameter changes',()=>{let a='/ip firewall filter\n',b='add chain=input action=drop\n',c='add action=accept chain=input\n';assert.ok(compareRsc(a+b+c,a+c+b).changes.some(x=>x.kind==='move'));assert.equal(compareRsc(a+b,a+c).changes.length,2)})
check('branch secrets omitted, duplicate IDs merged',()=>{s.admin='DoNotSave';s.wgPrivate='DoNotSave';saveBranch('Lab');saveBranch('Lab');let rows=profiles();assert.doesNotMatch(JSON.stringify(rows),/DoNotSave/);importCatalog({format:'routerkit-fleet-3',rows});assert.equal(profiles().length,2);assert.throws(()=>validatedProfiles([{id:'invalid'}]))})
check('clean CHR package port and credential substitution',()=>{const t=labPackage(dual());assert.equal(t.ports,6);assert.ok(t.rsc.includes('interface=ether6')&&!t.rsc.includes('OnlyTest')&&!t.rsc.includes(rkKey))})
check('CHR hardware limits',()=>{s.wifi=true;assert.throws(()=>labPackage(s))})
async function run(){
 const key=Buffer.from('77076d0a7318a57d3c16c17251b26645df4c2f87ebc0992ab177fba51db92c2a','hex').toString('base64')
 const pub=await deriveWG(key)
 check('X25519 RFC 7748',()=>assert.equal(Buffer.from(pub,'base64').toString('hex'),'8520f0098930a754748b7ddcb43ef75a0dbf3a0d26381af4eba4a98eaa9b4e6a'))
 const args={ip:'10.77.0.2',host:'lab.example.com',port:'13231',allowed:'172.16.99.0/24',server:pub,privateKey:newWG()}
 const config=phoneConfig(args),svg=makeQR(config)
 check('QR configuration and validation',()=>{assert.match(svg,/viewBox/);assert.match(config,/Address = 10.77.0.2\/32/);assert.throws(()=>phoneConfig({...args,host:'ex.invalid\nX'}))})
 if(process.env.QR_CHECK)require(process.env.QR_CHECK)(config,svg)
 const pkg=labPackage(dual()),report={format:'routerkit-report-3',version:'7.20.8',syntax:true,sha256:await digest(pkg.rsc)}
 assert.ok((await readReport(report,pkg)).syntax);await assert.rejects(readReport(report,{...pkg,rsc:pkg.rsc+'#'}));count++
 console.log(count,'V3 checks passed including CHR report matching')
}
run().catch(e=>{console.error(e);process.exitCode=1})
