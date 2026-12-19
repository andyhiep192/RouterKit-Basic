// Optional: npm install --no-save jsdom@26
const assert=require('node:assert/strict'),{JSDOM}=require('jsdom'),{webcrypto}=require('node:crypto'),fs=require('node:fs')
;(async()=>{
 const dom=new JSDOM(fs.readFileSync('dist/cfg-lab.html','utf8'),{url:'https://example.invalid/dist/cfg-lab.html?model=2927F',runScripts:'outside-only'})
 const {window:w}=dom,d=w.document
 Object.defineProperty(w.crypto,'subtle',{value:webcrypto.subtle})
 w.File.prototype.arrayBuffer=function(){return new Promise((resolve,reject)=>{const r=new w.FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsArrayBuffer(this)})}
 let exported,filename
 w.URL.createObjectURL=b=>(exported=b,'blob:mock');w.URL.revokeObjectURL=()=>{}
 w.HTMLAnchorElement.prototype.click=function(){filename=this.download}
 w.eval(fs.readFileSync('dist/cfg-lab.js','utf8'))
 await new Promise(r=>d.addEventListener('DOMContentLoaded',r,{once:true}))
 const $=id=>d.getElementById(id)
 assert.equal($('model').value,'2927F');assert.equal($('analyze').disabled,true)
 function select(id,bytes,name='test.cfg'){
  const el=d.querySelector('[data-case="'+id+'"]')
  Object.defineProperty(el,'files',{value:[new w.File([Uint8Array.from(bytes)],name)],configurable:true})
  el.dispatchEvent(new w.Event('change',{bubbles:true}))
 }
 function doInput(id,value){const e=$(id);if(e.type==='checkbox')e.checked=value;else e.value=value;e.dispatchEvent(new w.Event('input',{bubbles:true}))}
 doInput('firmware','4.4.5 (lab)');doInput('mode','not-protected')
 select('baseA',[1,2,3],'secret-filename.cfg');select('baseB',[1,2,3]);select('change',[1,3,3]);select('revert',[1,2,3])
 doInput('lab-only',true);assert.equal($('analyze').disabled,false)
 $('analyze').click()
 for(let i=0;i<50&&$('download').disabled;i++)await new Promise(r=>setTimeout(r,10))
 assert.equal($('output').hidden,false);assert.match($('summary').textContent,/Vigor2927F/)
 $('download').click();assert.equal(filename,'RouterKit-CFG-Lab-Vigor2927F.json')
 const text=await new Promise((resolve,reject)=>{const r=new w.FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsText(exported)})
 assert.ok(!text.includes('secret-filename'));assert.equal(JSON.parse(text).certification,'not-tested')
 doInput('model','3910');assert.equal($('download').disabled,true);assert.equal($('firmware').value,'');assert.equal($('lab-only').checked,false);assert.ok([...d.querySelectorAll('.sample-state')].every(el=>el.textContent==='Chưa chọn'))
 dom.window.close()
 console.log('CFG Lab DOM: 4-file gate, local analysis, sanitized JSON export and model reset passed')
})().catch(e=>{console.error(e);process.exit(1)})
