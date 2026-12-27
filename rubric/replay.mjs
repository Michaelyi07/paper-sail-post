import {game} from '../reference/physics.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=k=>JSON.parse(readFileSync(new URL(k,import.meta.url)))
const g=game(read('../inputs/level.json')),m=read('./route.json')
function run(){
 let s=g.reset(),trace=[]
 for(let i=0;i<=435;i++){
  const input={move:m.ranges.find(([a,b])=>a<=i&&i<b)?.[2]||0,jump:m.jump.includes(i),send:m.send.includes(i),reset:m.reset.includes(i)}
  s=g.step(s,input)
  if(s.on>=0)assert.ok(Math.abs(s.y-g.height(s.on,s.t))<.001)
  if([53,104,160,260,340,425,426,435].includes(i))trace.push([i,s.on,g.count(s),s.miss,s.deliveries,s.falls])
 }
 assert.deepEqual(s,g.reset())
 return trace
}
const trace=run()
console.log('frame platform letters refused delivered falls')
trace.forEach(row=>console.log(row.join(' ')))
const desired=[[53,1,1,0,0,0],[104,2,2,0,0,0],[160,3,2,0,0,0],[260,4,2,1,0,0],[340,5,3,1,0,0],[425,4,3,1,1,0],[426,4,3,1,1,0],[435,0,0,0,0,0]]
assert.deepEqual(trace,desired);assert.deepEqual(run(),trace)
const wrong=structuredClone(desired);wrong[3][4]=1
assert.throws(()=>assert.deepEqual(trace,wrong),assert.AssertionError)
let s=g.step(g.reset(),{jump:true})
assert.deepEqual(g.step({...s},{jump:true}),g.step({...s},{}))
s=g.reset()
for(let j=0;j<54;j++)s=g.step(s,{move:1,jump:j===0})
for(let j=0;j<240;j++){s=g.step(s,{});assert.equal(s.on,1);assert.equal(s.y,g.height(1,s.t))}
for(let j=0;j<130&&s.falls===0;j++)s=g.step(s,{move:1})
assert.equal(s.falls,1);assert.equal(g.count(s),1)
for(let delay=0;delay<240;delay++){
 let trial=g.reset()
 for(let k=0;k<delay;k++)trial=g.step(trial,{})
 for(let k=0;k<54;k++)trial=g.step(trial,{move:1,jump:k===0})
 for(let k=0;k<6;k++)trial=g.step(trial,{})
 assert.equal(trial.on,1,'start phase '+delay)
 assert.equal(g.count(trial),1)
}
console.log('PASS first lift, 240 launch phases')
console.log('PASS replay x2, wrong expectation rejected, no double jump, 240 riding steps, fall recovery')
const gale=()=>{let v=g.reset(true)
 for(let i=0;i<138;i++)v=g.step(v,{})
 for(let i=0;i<435;i++)v=g.step(v,{move:m.ranges.find(([a,b])=>a<=i&&i<b)?.[2]||0,jump:m.jump.includes(i),send:m.send.includes(i)})
 assert.equal(v.deliveries,1);assert.equal(v.falls,0);assert.ok(v.elapsed<=900)
 return v
}
assert.deepEqual(gale(),gale())
for(const weather of [false,true]){
 const original=g.reset(weather),pred=g.predict(original,1)
 assert.deepEqual(original,g.reset(weather))
 let state=g.reset(weather)
 for(let t=0;t<85;t++){state=g.step(state,{move:1,jump:t===0});if(state.on>=0)break}
 assert.equal(pred.on,state.on);assert.equal(pred.x,state.x)
}
console.log('PASS wind route 138, zero falls; landing forecast matched on both routes')
