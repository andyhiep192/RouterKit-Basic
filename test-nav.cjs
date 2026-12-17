const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const app=fs.readFileSync('dist/app.js','utf8'),platform=fs.readFileSync('dist/platform.js','utf8')
const fixture=platform.split('\n').filter(line=>/^const (launchers|entryPoints|buttonTab)=/.test(line)).join('\n')
const appHeader=app.slice(app.indexOf('const icons='),app.indexOf('const grid=')).replace("document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=I(el.dataset.i))","")
const navFunctions=app.slice(app.indexOf('function renderNavigation('),app.indexOf('function render(){'))
let drawerOpen=false,expanded='',focusClose=0,focusMenu=0
const menuToggle={setAttribute(k,v){assert.equal(k,'aria-expanded');expanded=v},focus(){focusMenu++}}
const context={document:{body:{classList:{contains:()=>drawerOpen,toggle:(_,value)=>{drawerOpen=value}}}},$:id=>id==='menuToggle'?menuToggle:{querySelector:()=>({focus(){focusClose++}})}}
const {renderNavigation,setDrawer}=vm.runInNewContext(fixture+'\n'+appHeader+'\n'+navFunctions+'\n;({renderNavigation,setDrawer})',context)
let n=0
for(let tab=0;tab<=16;tab++){
 const html=renderNavigation(tab), mobile=html.split('<div class="mobileNav">')[1]
 const groups=[...mobile.matchAll(/<details class="nav-fold([^"]*)" name="routerkit-mobile-nav"( open)?>/g)]
 assert.equal(groups.length,4,'four compact groups')
 assert.equal(groups.filter(g=>g[2]).length,1,'only active group opens')
 const expected=tab<5?0:tab<10?1:tab===10?3:2
 assert.equal(groups.findIndex(g=>g[2]),expected)
 for(let i=0;i<=16;i++)assert.equal((mobile.match(new RegExp('data-act="go:'+i+'"','g'))||[]).length,1,'page '+i+' retained')
 assert.equal((mobile.match(/aria-current="(?:step|page)"/g)||[]).length,1)
 assert.ok(mobile.includes('data-act="checks"')&&mobile.includes('data-act="reset"'))
 n++
}
setDrawer(true);assert.equal(drawerOpen,true);assert.equal(expanded,'true');assert.equal(focusClose,1)
setDrawer(false);assert.equal(drawerOpen,false);assert.equal(expanded,'false');assert.equal(focusMenu,1)
const html=fs.readFileSync('dist/index.html','utf8'),css=fs.readFileSync('dist/style.css','utf8')
assert.match(html,/id="menuToggle".*aria-expanded="false"/)
assert.match(html,/class="drawer-close plain".*aria-label="Đóng danh mục"/)
assert.match(css,/#nav\{flex:1;min-height:0;max-height:none;overflow:auto/)
assert.match(css,/\.open aside#side\{display:flex/)
console.log(n+' navigation-state tests passed; drawer open/close and layout hooks passed')
