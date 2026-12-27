export function game(level){
 const {gravity,jump,speed,spawn,platforms,mail,box}=level
 const height=(i,t)=>platforms[i][1]+platforms[i][3]*Math.sin(t*Math.PI/120)
 const reset=(wind=false)=>({wind,elapsed:0,running:false,x:spawn[0],y:spawn[1],vy:0,t:0,on:0,bag:0,face:1,deliveries:0,miss:0,falls:0,notice:'',until:0})
 const count=s=>mail.filter((_,i)=>s.bag&(1<<i)).length
 function step(s,input){
  if(input.reset)return reset(s.wind)
  if(s.deliveries)return s
  if(input.move||input.jump)s.running=true
  if(s.running)s.elapsed++
  const note=text=>{s.notice=text;s.until=s.t+105}
  if(input.jump&&s.on>=0){s.vy=-jump;s.on=-1}
  if(input.move)s.face=Math.sign(input.move)
  s.x=Math.max(15,Math.min(level.width-15,s.x+Math.sign(input.move||0)*speed+(s.on<0&&s.wind?gust(s.t):0)))
  const y0=s.y
  s.vy+=gravity;s.y+=s.vy
  let hit=-1
  platforms.forEach(([x,,w],i)=>{
   const y=height(i,s.t)
   if(s.x+10>x&&s.x-10<x+w&&s.vy>=0&&y0<=y+.01&&(s.on===i||s.y>=height(i,s.t+1))&&(hit<0||y<height(hit,s.t)))hit=i
  })
  s.on=hit
  if(hit>=0){s.vy=0;s.y=height(hit,s.t+1)}
  s.t++
  if(s.t>=s.until)s.notice=''
  if(s.y>level.height+40){
   s.x=spawn[0];s.y=spawn[1];s.on=0;s.vy=0;s.falls++;note('回到起点 · 已收信件保留')
  }
  mail.forEach(([n,dx],i)=>{
   if(!(s.bag&(1<<i))&&Math.abs(s.x-platforms[n][0]-dx)<=26&&Math.abs(s.y-22-(height(n,s.t)-43))<=32){
    s.bag|=1<<i;note('收信 '+count(s)+' / 3')
   }
  })
  if(input.send){
   if(s.on!==4||Math.abs(s.x-box[0])>52)note('请到红色邮筒旁投递')
   else if(count(s)!==3){s.miss++;note('还差 '+(3-count(s))+' 封 · 邮筒未开')}
   else {s.deliveries=1;note('投递成功')}
  }
  return s
 }
 function gust(t){return 1.55*Math.sin(t*Math.PI/100)}
 function predict(s,move){
  const ghost={...s}
  for(let k=0;k<85;k++){
   step(ghost,{move,jump:k===0&&s.on>=0})
   if(ghost.falls>s.falls)return null
   if(ghost.on>=0)return ghost
  }
  return null
 }
 return {reset,step,count,height,gust,predict}
}
