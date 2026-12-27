import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {start} from '../serve.mjs'
import {pathToFileURL} from 'node:url'
const {chromium}=await import(process.argv[3]?pathToFileURL(process.argv[3]):'playwright')
const {service,url}=await start()
const errors=[],dir='check-'+Date.now()
let b
try{
 await mkdir(dir)
 b=await chromium.launch({executablePath:process.argv[2]||undefined,args:['--enable-unsafe-swiftshader']})
 const p=await b.newPage({viewport:{width:1120,height:790}})
 console.log('Node',process.version,'Chromium',b.version())
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await p.route('**/*',r=>{if(r.request().url().startsWith(url+'/'))return r.continue();errors.push('External request');return r.abort()})
 const shot=name=>p.screenshot({path:dir+'/'+name+'.png',fullPage:true})
 // Count fixed input steps, independently of display refresh.
 await p.addInitScript(()=>{
  let queue=[],clock=10
  window.requestAnimationFrame=f=>queue.push(f)
  window.advance=n=>{while(n-->0){clock+=1000/60+0.00001;const q=queue;queue=[];q.forEach(f=>f(clock))}}
 })
 await p.goto(url)
 await p.waitForFunction(()=>window.snapshot&&document.images.length===0,null,{polling:50})
 await p.waitForTimeout(200)
 await p.evaluate(()=>{advance(1);advance(1)})
 const reset=()=>p.evaluate(()=>{
   dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR'}));advance(1)
   dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR'}))
 })
 await reset();await shot('start')
 const route=await (await import('node:fs/promises')).readFile(new URL('./route.json',import.meta.url),'utf8')
 let cursor=0
 for(const [end,count,miss,success] of [[260,2,1,0],[340,3,1,0],[426,3,1,1],[435,0,0,0]]){
  const v=await p.evaluate(({a,end,m})=>{
   function key(code,down){dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))}
   for(let i=a;i<=end;i++){
    for(const [start,stop,dir] of m.ranges){
     if(start===i||stop===i)key(dir===1?'ArrowRight':'ArrowLeft',start===i)
    }
    const actions=[['Space',m.jump],['KeyE',m.send],['KeyR',m.reset]]
    for(const [code,list] of actions)if(list.includes(i))key(code,true)
    advance(1)
    for(const [code,list] of actions)if(list.includes(i))key(code,false)
   }
   return snapshot()
  },{a:cursor,end,m:JSON.parse(route)})
  cursor=end+1
  console.log(end,v.x,v.count,v.miss,v.deliveries)
  assert.deepEqual([v.count,v.miss,v.deliveries],[count,miss,success])
  await shot('frame'+end)
 }
 const box=await p.locator('#right').boundingBox()
 await p.mouse.move(box.x+10,box.y+10);await p.mouse.down();await p.evaluate(()=>advance(5));await p.mouse.up()
 assert.ok(await p.evaluate(()=>snapshot().x>80))
 await p.locator('#jump').click({force:true});await p.evaluate(()=>advance(2))
 assert.ok(await p.evaluate(()=>snapshot().y<404))
 await p.locator('#again').click({force:true});await p.evaluate(()=>advance(1))
 assert.equal(await p.evaluate(()=>snapshot().x),80)
 console.log('PASS pointer movement jump reset')
 await p.locator('#route').click({force:true});await p.evaluate(()=>advance(2))
 assert.ok(await p.evaluate(()=>snapshot().wind))
 await shot('wind')
 await p.locator('#pause').click({force:true})
 const frozen=await p.evaluate(()=>snapshot())
 await p.evaluate(()=>advance(15))
 assert.deepEqual(await p.evaluate(()=>snapshot()),frozen)
 await p.locator('#pause').click({force:true})
 await p.locator('#guide').click({force:true})
 assert.ok(await p.evaluate(()=>!snapshot().hints&&!snapshot().paused))
 console.log('PASS route switch, pause, hint switch')
 assert.deepEqual(errors,[])
 console.log('PASS browser checks; errors',errors.length)
}finally{await b?.close();service.closeAllConnections();service.close()}
