import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import fs from 'node:fs'
fs.mkdirSync('shots',{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
try{
for(const mobile of [false,true]){
const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile,offline:true})
p.setDefaultTimeout(3500)
const errors=[];p.on('pageerror',e=>errors.push(e.message))
await p.addInitScript(()=>{let cb,t=0;window.requestAnimationFrame=f=>cb=f;window.tick=n=>{while(n--)cb(t+=50)}})
await p.goto(pathToFileURL(process.env.GAME||process.cwd()+'/play.html').href)
const tick=(n=1)=>p.evaluate(n=>tick(n),n)
const click=async s=>{let l=p.locator(s);await (mobile?l.tap():l.click());await tick()}
const opt=(i=1)=>click('#opts button:nth-child('+i+')')
const press=async k=>{await p.keyboard.press(k);await tick()}
const act=()=>mobile?click('#act'):press('e')
const move=async(k,n)=>{await p.keyboard.down(k);await tick(n);await p.keyboard.up(k);await tick()}
const shot=name=>p.screenshot({path:'shots/'+name+'.jpg',quality:92})
assert(Math.abs(await p.locator('video').evaluate(v=>v.duration)-12)<.1)
await click('#start');await opt();await tick(4)
await shot(mobile?'portrait':'camp')
if(mobile){
const c=await p.context().newCDPSession(p)
const swipe=async(x,y,u,v,n)=>{for(let [type,touchPoints] of [['touchStart',[{x,y}]],['touchMove',[{x:u,y:v}]],['touchEnd',[]]]){await c.send('Input.dispatchTouchEvent',{type,touchPoints});if(type==='touchMove')await tick(n)}await tick()}
let r=await p.locator('#stick').boundingBox()
await swipe(r.x+52,r.y+52,r.x+52,r.y+5,14)
await swipe(300,340,230,340,1)
await click('#lamp');await p.setViewportSize({width:844,height:390});await tick();await shot('landscape')
}else{
await p.mouse.move(450,320);await p.mouse.down();await p.mouse.move(540,335);await p.mouse.up();await click('#mark')
await press('f');await move('w',14)
}
assert(await p.isVisible('#act'))
await (mobile?click('#phone'):press('p'));await act()
assert(await p.locator('#album').evaluate(i=>i.src.length>3000));await opt()
await act();await opt()
assert.match(await p.innerText('#goal'),/小满/)
assert.deepEqual(errors,[])
console.log(mobile?'touch':'desktop','camp OK')
if(mobile){await p.close();continue}
await press('Escape');await opt()
await move('d',28);await click('#mark');await move('w',34);await act();await opt(2)
assert.match(await p.innerText('#goal'),/收音机/)
console.log('prologue OK')
await p.close()
}
}finally{await browser.close()}
