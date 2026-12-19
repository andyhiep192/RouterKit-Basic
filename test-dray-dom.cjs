// Optional DOM smoke test: npm install --no-save jsdom@26 (not needed to run the app).
const {JSDOM}=require('jsdom'),assert=require('node:assert/strict'),fs=require('node:fs'),{webcrypto}=require('node:crypto')
;(async()=>{
 const dom=new JSDOM('<div id="draytek"></div>',{runScripts:'outside-only',url:'https://example.invalid/dist/index.html#draytek'})
 const {window:w}=dom,d=w.document
 Object.defineProperty(w.crypto,'subtle',{value:webcrypto.subtle})
 w.File.prototype.arrayBuffer=function(){return new Promise((resolve,reject)=>{const r=new w.FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsArrayBuffer(this)})}
 let fileBlob,downloadName
 w.URL.createObjectURL=b=>(fileBlob=b,'blob:test');w.URL.revokeObjectURL=()=>{}
 w.HTMLAnchorElement.prototype.click=function(){downloadName=this.download}
 w.HTMLElement.prototype.scrollIntoView=()=>{}
 w.confirm=()=>true
 for(const f of ['dray-advanced.js','dray.js'])w.eval(fs.readFileSync('dist/'+f,'utf8'))
 const by=id=>d.getElementById('dv-'+id),tab=i=>d.querySelector('[data-page="'+i+'"]').click(),field=(k,v)=>{const x=d.querySelector('[name="'+k+'"]');x.value=v;x.dispatchEvent(new w.Event('input',{bubbles:true}))}
 const checked=(id,v)=>{const x=by(id);x.checked=v;x.dispatchEvent(new w.Event('change',{bubbles:true}))}
 const cfg=async(which,name,bytes)=>{
  const x=by(which),file=new w.File([Uint8Array.from(bytes)],name)
  Object.defineProperty(x,'files',{value:[file],configurable:true})
  x.dispatchEvent(new w.Event('change',{bubbles:true}))
  for(let i=0;i<40&&!by(which+'-info').textContent.includes('SHA-256:');i++)await new Promise(r=>setTimeout(r,10))
  assert.match(by(which+'-info').textContent,/SHA-256:/)
 }
 for(const model of ['2927','2915','2926','2927F','2927ac','2865','3910']){
  d.querySelector('[data-model="'+model+'"]').click()
  assert.equal(d.querySelector('[data-model="'+model+'"]').getAttribute('aria-pressed'),'true')
  for(const [i,k] of [[2,'vlan'],[3,'fw'],[4,'nat'],[5,'vpn'],[6,'qos']]){
   tab(i);assert.equal(d.querySelectorAll('#dv-config .dv-panel')[i].hidden,false)
   field(k+'0_mode','set')
   assert.equal(d.querySelector('[data-advanced="'+k+'0_"]').hidden,false)
   if(k==='vpn'){field('vpn0_peer','198.51.100.2');field('vpn0_key','SampleTestKey-NotReal-2026')}
  }
  tab(7);const code=by('code').textContent
  const legacy=model.startsWith('2926')
  for(const expected of (legacy?['vlan vid','vpn setup','qos setup']:['vlan vid','ipf rule','srv nat portmap','vpn setup','qos setup']))assert.ok(code.includes(expected),by('warn').textContent)
  if(legacy){assert.doesNotMatch(code,/ipf rule|srv nat portmap|qos setup -W/);assert.match(by('checks').textContent,/Firewall Web UI/);assert.match(by('checks').textContent,/NAT Web UI/)}

  assert.ok(!code.includes('SampleTestKey'))
  assert.equal(by('export').disabled,true)
  checked('cli-ack',true);assert.equal(by('export').disabled,false)
  checked('show',true);assert.match(by('code').textContent,/SampleTestKey/)
  tab(8);by('fw-version').value='test version'
  await cfg('before','before.cfg',[0,1,2]);await cfg('after','after.cfg',[0,1,2])
  checked('attest',true);assert.equal(by('native-save').disabled,true);assert.match(by('cfg-status').textContent,/giống nhau/)
  await cfg('after','after.cfg',[0,1,3]);checked('attest',true);assert.equal(by('native-save').disabled,false)
  by('native-save').click();assert.equal(downloadName,'after.cfg')
  assert.deepEqual([...new Uint8Array(await fileBlob.arrayBuffer())],[0,1,3])
 }
 assert.equal(d.querySelector('[data-model="2926ac"]'),null)
 for(const m of ['2928be','2136ax']){
  d.querySelector('[data-model="'+m+'"]').click();tab(0);field('type0','ppp');assert.equal(d.querySelector('[name="pass0"]'),null)
  tab(3);field('fw0_mode','set');tab(7);assert.equal(by('code').textContent,'');assert.match(by('warn').textContent,/Web UI/);assert.equal(by('export').disabled,true);assert.equal(by('checklist').hidden,false);by('check-save').click();assert.equal(downloadName,'Vigor'+m+'-kiem-tra.txt')
  tab(8);assert.match(d.querySelector('#dv-cfg a').href,new RegExp('model='+m));tab(9);assert.equal(by('opt').hidden,false)
 }
 d.querySelector('[data-model="2927"]').click()
 tab(5);assert.equal(d.querySelector('[name="vpn0_key"]').value,'')
 tab(8);assert.equal(by('native-save').disabled,true)
 dom.window.close()
 console.log('9 model DOM navigation, secret clearing/masking, CFG SHA-256, byte-exact download tests passed')
})().catch(e=>{console.error(e);process.exit(1)})
