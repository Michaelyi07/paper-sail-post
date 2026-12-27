import {game} from './physics.mjs'
const level=await (await fetch('./inputs/level.json')).json()
const letter=new Image(),vane=new Image()
letter.src='./inputs/envelope.svg'
vane.src='./inputs/vane.svg'
const g=game(level),c=document.querySelector('canvas').getContext('2d')
const ink='#19394c',cream='#fff6da',red='#db4334',gold='#ffcf42'
let s=g.reset(),held={},press={},last=0,acc=0
function rect(x,y,w,h,color,r=0){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function poly(fill,...a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fillStyle=fill;c.fill()}
function circle(x,y,r,f){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=f;c.fill()}
function txt(a,x,y,sz,col=ink){c.font='bold '+sz+'px system-ui';c.textAlign='center';c.fillStyle=col;c.fillText(a,x,y)}
function gradient(y,h,colors){
 const f=c.createLinearGradient(0,y,0,y+h)
 colors.forEach((q,i)=>f.addColorStop(i/(colors.length-1),q));return f
}
function stroke(col,w,...a){
 c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function star(x,y,r,col){poly(col,x-r,y,x-r*.2,y-r*.2,x,y-r*1.4,x+r*.2,y-r*.2,x+r,y,x+r*.2,y+r*.2,x,y+r*1.4,x-r*.2,y+r*.2)}
function cloud(x,y,k,light,shade){
 c.save();c.translate(x,y);c.scale(k,k)
 for(const [cx,cy,r] of [[-58,0,24],[-23,-13,33],[9,-29,38],[44,-6,29],[70,0,16]])circle(cx,cy,r,light)
 rect(-80,-2,168,22,light,11)
 c.beginPath();c.moveTo(-80,15);c.quadraticCurveTo(-70,-16,-46,1);c.quadraticCurveTo(-23,-30,-12,-9);c.quadraticCurveTo(20,-51,45,-4);c.quadraticCurveTo(65,-8,84,9);c.quadraticCurveTo(86,20,70,20);c.lineTo(-65,20);c.fillStyle=shade;c.fill()
 rect(-97,24,67,4,light,2);rect(16,30,53,3,light,2);c.restore()
}
function pine(x,y,k,color){rect(x-1,y-11*k,3,11*k,'#875637');for(let j=0;j<3;j++)poly(color,x-(10-j*2)*k,y-(6+8*j)*k,x,y-(28+8*j)*k,x+(10-j*2)*k,y-(6+8*j)*k)}
function house(x,y,k,w){
 c.save();c.translate(x,y);c.scale(k,k)
 rect(-16,-28,33,29,'#f1ce90');rect(7,-28,10,29,'#af6451')
 rect(-12,-17,8,10,'#244c60',2);rect(-10,-16,4,6,w?'#ffda71':'#8cc9c2')
 rect(0,-15,7,16,'#74382c',3);rect(7,-47,5,17,'#7c4e40')
 poly('#ae4933',-21,-26,-5,-45,10,-45,22,-26)
 poly('#f37b42',-21,-26,-5,-45,10,-26)
 stroke('#ffbf64',2,-21,-26,-5,-45,9,-26);c.restore()
}
function island(x,y,k,w){
 c.save();c.translate(x,y);c.scale(k,k)
 poly('#47636c',-68,0,63,0,42,34,13,40,5,65,-33,43)
 poly('#9a6953',-68,0,-12,0,-26,33,-42,29)
 poly('#6e5660',-28,9,27,3,13,40,5,65)
 for(let j=0;j<6;j++)pine(-49+j*18,-6,.7+j%3*.25,j%2?'#2c6d61':'#194d52')
 house(-15,-4,1,w);house(18,-6,.7,w)
 rect(-70,-7,136,12,'#568047',5);rect(-71,-9,137,5,'#ccce69',3)
 for(let i=0;i<4;i++)rect(28+i*3,-6,3,60+(i*37)%32,i%2?'#95ded8':'#69b4c8',2)
 c.restore()
}
function paintBackdrop(w){
 const sky=gradient(0,520,w?['#282b5d','#865976','#ee9273','#fef0bb']:['#2679a8','#61bcd0','#ffdb9e','#fff1c9'])
 rect(0,0,1000,520,sky)
 const sun=gradient(30,132,['#fffde0','#ffcb72'])
 for(let j=4;j>=0;j--)circle(829,103,65+j*25,'#ffe18a13')
 circle(829,103,66,sun)
 if(w)for(let j=0;j<55;j++)star(j*57%1000,j*77%200,1+j%3,'#ffe6a3')
 for(let j=0;j<7;j++)cloud((j*197+82)%1050,124+(j*53)%135,.46+(j%3)*.26,w?'#f8b299':'#ffefcb',w?'#db8984':'#f7d6af')
 for(let a=0;a<2;a++)for(let j=-1;j<10;j++){
  const x=j*157+a*62,y=217+a*70+(j*73+119)%125
  poly(a?'#519399':'#90b7b2',x-164,520,x-36,y+34,x,y,x+83,y+94,x+213,520)
  poly(a?'#417d8e':'#73a6ad',x,y,x+60,y+55,x+193,520,x+42,520)
  poly('#fff0cc',x-41,y+42,x,y,x+39,y+36,x+4,y+25,x-4,y+34,x-17,y+26)
 }
 // Receding aqueduct above a bank of mist.
 for(let j=-1;j<12;j++){
  const x=j*96,y=391+5*Math.sin(j)
  c.beginPath();c.moveTo(x,y+116);c.lineTo(x,y);c.lineTo(x+96,y);c.lineTo(x+96,y+116);c.lineTo(x+86,y+116);c.lineTo(x+86,y+60);c.bezierCurveTo(x+86,y+8,x+10,y+8,x+10,y+60);c.lineTo(x+10,y+116);c.fillStyle='#456b7d';c.fill()
  rect(x,y-4,97,7,'#ecaa6c')
  for(let b=0;b<6;b++)rect(x+b*16,y-16,2,12,'#46626a')
  rect(x,y-16,97,2,'#46626a')
 }
 island(344,229,.52,w);island(72,298,.68,w);island(965,165,.35,w)
 for(let j=0;j<11;j++)cloud(j*112-32,492+(j*17)%26,.85+j%3*.31,'#fff3cf','#f1c8a5')
 if(w)rect(0,180,1000,340,gradient(180,340,['#48335900','#56457355']))
}
let background=null,lastWeather=null
function scenery(){
 if(lastWeather!==s.wind){
  paintBackdrop(s.wind);background=document.createElement('canvas');background.width=1000;background.height=520
  background.getContext('2d').drawImage(c.canvas,0,0);lastWeather=s.wind
 }else c.drawImage(background,0,0)
 const t=s.t
 c.save();c.globalAlpha=.45
 for(let n=0;n<4;n++)cloud(((n*407+t*.14)%1400)-180,436+n*30,1.1,'#ffeed3','#ffdfc1')
 c.restore()
 for(let n=0;n<14;n++){
  let x=1000-((n*187+t*(s.wind?3.8:.6))%1180)
  rect(x,66+n*28,18+n%4*10,1.8,'#ffffff88',1)
 }
 for(let j=0;j<5;j++){
  const x=(t*.32+j*28+309)%1080-40,y=94+j%3*10+8*Math.sin(t/50+j)
  const f=Math.cos(t/12+j)*4
  stroke(ink,1.7,x-8,y-f,x,y+2,x+7,y-f)
 }
}
function dock(x,y,w,travel,i){
 c.save();c.translate(x,y)
 if(!travel){
  poly('#453745',7,9,w-6,9,w-22,38,w*.68,48,w*.53,67,22,46)
  for(let j=16;j<w-20;j+=19)poly(j%2?'#815044':'#a56843',j,17,j+23,17,j+9,39+(j*17)%21)
  for(let j=29;j<w-15;j+=33){
   let h=15+j%26;stroke('#225347',3,j,19,j+4,28+h)
   for(let k=0;k<h;k+=7)circle(j+4+(k%2?3:-3),23+k,4,'#4c8d5a')
  }
  for(let j=4;j<w;j+=8)poly('#568744',j-4,1,j,-(j%8+3),j+6,1)
 }else{
  for(const u of [w*.23,w*.77]){
   rect(u-3,17,6,28,ink);rect(u-11,24,22,17,ink,4);rect(u-8,27,16,8,'#e8983d',3)
   const len=6+Math.abs(Math.sin(s.t*.19))*24
   rect(u-len,42,len*2,5,ink,2);circle(u,44,5,'#fac23e')
   stroke('#fffce1',2,u-6,54,u-9,66);stroke('#fffce1',2,u+6,54,u+10,64)
  }
 }
 rect(0,0,w,23,ink,6)
 for(let j=3;j<w-8;j+=19)rect(j,3,Math.min(17,w-3-j),15,travel?'#cf7935':'#b3653d',2)
 rect(0,0,w,6,travel?'#ffd051':'#bdda61',3);rect(4,1,w-8,2,'#fff9cc',1)
 for(let j=10;j<w;j+=20)circle(j,13,2,ink)
 if(travel){rect(w/2-13,5,26,26,ink,9);txt('↕',w/2,25,20,'#ffd563')}
 c.restore()
}
let paused=false,hints=true,move=0,bests=[Infinity,Infinity],burst=0,burstX=0,burstY=0
const el=id=>document.getElementById(id)
function draw(){
 const t=s.t,near=s.on===4&&Math.abs(s.x-914)<=52
 c.save();const pan=Math.max(0,78-s.y);if(pan){rect(0,0,1000,pan+1,s.wind?"#282b5d":"#2679a8");c.translate(0,pan)}
 scenery()
 c.drawImage(vane,17,303,66,101)
 level.platforms.forEach(([x,,w,travel],i)=>dock(x,g.height(i,t),w,travel,i))
 level.mail.forEach(([n,dx],i)=>{
  if(s.bag&(1<<i))return
  const x=level.platforms[n][0]+dx,y=g.height(n,t)-43
  circle(x,y,28,'#fff3a47a')
  c.drawImage(letter,x-22,y-16+Math.sin(t/18+i)*3,44,32)
  star(x+23,y-16,5+Math.sin(t/13+i)*2,'#fffdce')
  star(x-23,y+13,3,'#fff4ba')
 })
 const [x,y]=level.box
 rect(x-9,y-41,18,41,ink);rect(x-32,y-84,64,62,ink,13);rect(x-29,y-81,58,55,red,11)
 circle(x,y-81,23,ink);circle(x,y-81,20,red)
 rect(x-25,y-84,50,24,red,7);rect(x-19,y-75,38,10,ink,4);rect(x-14,y-53,28,17,cream,2);txt('〒',x,y-40,13,red)
 rect(x+25,y-102,4,44,ink);rect(x+27,y-102,18,12,g.count(s)===3?'#bcf077':gold,3)
 if(near||g.count(s)===3){rect(x-45,y-137,90,26,ink,8);txt('投递  E',x,y-118,15,cream)}
 if(hints&&!paused&&!s.deliveries&&(move||s.on<0)){
  const p=g.predict(s,move)
  if(p){c.save();c.setLineDash([3,5]);stroke('#fffce6',2,p.x-18,p.y-4,p.x+18,p.y-4);c.restore()
   poly(ink,p.x-10,p.y-23,p.x+10,p.y-23,p.x,p.y-10);poly(cream,p.x-7,p.y-23,p.x+7,p.y-23,p.x,p.y-14)}
 }
 if(s.on>=0){c.fillStyle='#132a3970';c.beginPath();c.ellipse(s.x,s.y-1,19,4,0,0,7);c.fill()}
 if(s.t-burst<27&&burst){
  for(let j=0;j<9;j++){const k=s.t-burst;star(burstX+Math.cos(j*.698)*k*2,burstY+Math.sin(j*.698)*k*2,6-k*.2,j%2?cream:gold)}
 }
 c.save();c.translate(s.x,s.y);c.scale(s.face,1)
 const f=move&&s.on>=0?Math.sin(t*.48)*5:0;rect(-12+f,-9,11,9,ink,3);rect(4-f,-9,11,9,ink,3)
 rect(-14,-35,27,28,ink,9);rect(-10,-30,19,20,gold,4)
 poly(ink,-3,-47,-52,-67,-32,-29,-10,-32);poly(cream,-6,-46,-47,-62,-29,-34);poly('#a7d5dc',-47,-62,-19,-39,-28,-34)
 poly(red,0,-31,-41,-27+Math.sin(t/6)*6,-30,-20,6,-25)
 rect(-16,-26,11,18,red,4);rect(-14,-23,7,4,cream);circle(2,-43,17,ink);circle(5,-42,13,cream);circle(11,-45,3,ink)
 poly('#ed8a39',17,-44,28,-40,16,-38)
 rect(-16,-61,34,11,red,5);rect(-16,-54,43,5,ink,3);circle(4,-57,3,gold)
 c.restore()
 
 c.restore()
 rect(17,16,181,47,ink,15)
 for(let j=0;j<3;j++){const x=29+j*39;if(s.bag&(1<<j))c.drawImage(letter,x,28,32,23);else{rect(x,28,32,23,'#436272',5);txt(String(j+1),x+16,45,14,cream)}}
 txt(g.count(s)+'/3',169,47,19,cream)
 let msg=s.notice||(near?'按 E 投递':g.count(s)===3?'已集齐 · 前往红色邮筒':s.bag&4?'继续收集剩余信件':'收集三封信 · 送往右侧邮筒')
 if(s.deliveries||paused){
  rect(0,0,1000,520,'#142b41a1');rect(275,139,450,243,cream,28)
  c.save();c.strokeStyle=red;c.lineWidth=3;c.setLineDash([12,7]);c.strokeRect(297,158,406,202);c.restore()
  if(s.deliveries){
   const stars=1+Number(s.falls===0)+Number(s.elapsed<=900)
   txt('投递成功',500,217,36);txt('★'.repeat(stars)+'☆'.repeat(3-stars),500,260,35,'#bb5426')
   txt((s.elapsed/60).toFixed(2)+' 秒　·　跌落 '+s.falls+' 次　·　拒收 '+s.miss+' 次',500,301,18)
   txt('按 R 再飞一程',500,339,16)
  }else {txt('邮路暂停',500,245,36);txt('按 P 或点击继续',500,299,20)}
 }
 const wind=g.gust(s.t),mode=s.wind?'暮色阵风 '+(wind<0?'← ':'→ ')+Math.abs(wind).toFixed(1):'晴空邮路  /  01'
 const best=bests[+s.wind]
 for(const [k,v] of Object.entries({mode,status:paused?'已暂停':msg,time:(s.elapsed/60).toFixed(1)+' s　·　跌落 '+s.falls,best:'本页最佳　'+(isFinite(best)?(best/60).toFixed(2)+' s':'—')}))if(el(k).textContent!==v)el(k).textContent=v
}
const keys={ArrowLeft:'left',ArrowRight:'right',Space:'jump',KeyE:'send',KeyR:'again',KeyP:'pause'}
function down(k){
 if(k==='guide'){hints=!hints;el(k).setAttribute('aria-pressed',hints);return}
 if(k==='pause'&&!s.deliveries){paused=!paused;held={};press={};el(k).textContent=paused?'继续 P':'暂停 P';return}
 if(k==='route'||k==='again'){
  paused=false;el('pause').textContent='暂停 P'
  if(k==='route'){
   s=g.reset(!s.wind);el(k).setAttribute('aria-pressed',s.wind);el(k).textContent=s.wind?'切换晴空 · 新局':'切换阵风 · 新局'
  }
  held={};press={again:true};burst=0;move=0;return
 }
 if(paused)return
 if(k==='left'||k==='right')held[k]=true;else press[k]=true
}
window.onkeydown=e=>{if(keys[e.code]){e.preventDefault();if(!e.repeat)down(keys[e.code])}}
window.onkeyup=e=>{delete held[keys[e.code]]}
window.onblur=()=>{held={};press={}}
for(const b of document.querySelectorAll('button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);down(b.id)}
 b.onlostpointercapture=b.onpointercancel=b.onpointerup=()=>delete held[b.id]
 b.onclick=e=>{if(!e.detail)down(b.id)}
}

function frame(now){
 acc+=Math.min(100,now-(last||now));last=now
 while(acc+1e-7>=1000/60){
  const n=s.bag,was=s.deliveries
  move=Number(!!held.right)-Number(!!held.left)
  if(!paused)s=g.step(s,{move,jump:press.jump,send:press.send,reset:press.again})
  if(!was&&s.deliveries)bests[+s.wind]=Math.min(bests[+s.wind],s.elapsed)
  if(s.bag>n){burst=s.t;burstX=s.x;burstY=s.y-30}
  press={};acc-=1000/60
 }
 draw();requestAnimationFrame(frame)
}
window.snapshot=()=>({...s,count:g.count(s),paused,hints})
Promise.all([letter.decode(),vane.decode()]).then(()=>requestAnimationFrame(frame))
