import {T,V,cl,rnd,pi,tau,sin,cos} from './craft.js'
export const $=id=>document.getElementById(id)
const icons={
 snow:'M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3M3.34 7l17.32 10M3.6 10.6L7.67 9.5 6.6 5.4M17.4 18.6l-1.07-4.1 4.07-1.1M3.34 17L20.66 7M3.6 13.4l4.07 1.1-1.07 4.1M17.4 5.4l-1.07 4.1 4.07 1.1',
 moon:'M19.9 14.8A8.9 8.9 0 019.2 4.1 8.9 8.9 0 1019.9 14.8ZM17 3v5m-2.5-2.5h5M21 9v2m-1-1h2',
 full:'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5',
 help:'M21.4 12a9.4 9.4 0 11-18.8 0 9.4 9.4 0 1118.8 0ZM9.23 9a2.85 2.85 0 115.67.47c-.43 2.5-2.9 2.03-2.9 4.5M12 17h.01',
 map:'M2 6l6-2.6L16 6l6-2.6v14.7l-6 2.5L8 18l-6 2.6ZM8 3.4V18m8-12v14.6',
 walk:'M16.5 5a1.8 1.8 0 11-3.6 0 1.8 1.8 0 113.6 0ZM8 13l1-4 4-1 2.6 4.5L19 14M13 8l-2 6 4 3 1 5M10 16l-1 3-4 2',
 up:'M6 15l6-6 6 6',reset:'M4 10a8.5 8.5 0 11.68 6M4 4v6h6',
 close:'M6 6l12 12M18 6L6 18',
 drag:'M3 12h18M6 9l-3 3 3 3M18 9l3 3-3 3M9 6l3-3 3 3M9 18l3 3 3-3M12 3v18',
 mouse:'M18.4 9a6.4 6.4 0 10-12.8 0v6a6.4 6.4 0 0012.8 0ZM12 6v4',
 touch:'M5 4l14 9-6 .9-2.3 6.6ZM14 15l5 6'
}
export function ui(ctx){
 document.querySelectorAll('[data-icon]').forEach(o=>{
  o.innerHTML='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[o.dataset.icon]+'"/></svg>'
  if(o.title)o.setAttribute('aria-label',o.title)
  if(o.tagName!=='BUTTON')o.style.display='flex'
 })
 const {camera,renderer,world,night,act}=ctx,canvas=$('scene')
 const targets=[],blocks=[],keys=new Set(),pointers=new Map(),touch=V(),ray=new T.Raycaster()
 const to=V(0,2.58,0),aim=to.clone(),eye=V(0,4.25,13.7)
 const homeLength=eye.distanceTo(to)
 let yaw=0,angle=Math.atan2(1.67,13.7),radius=homeLength,walking=false,move=0,timer,snowLevel=1
 let destYaw=yaw,destAngle=angle,destR=radius,mouseX=0,mouseY=0,showTip=false,lastTap=0
 let lastTime=0
 ctx.dim=false;ctx.occluders=[]
 ctx.block=(x,z,r)=>blocks.push([x,z,r])
 const say=ctx.say=msg=>{
  $('toast').textContent=msg;$('toast').classList.add('visible')
  clearTimeout(timer);timer=setTimeout(()=>$('toast').classList.remove('visible'),2900)
 }
 ctx.hit=(parent,position,scale,title,press,secret=false)=>{
  const target=new T.Mesh(new T.SphereGeometry(1,16,12),new T.MeshBasicMaterial())
  target.position.set(...position);target.scale.set(...scale)
  target.visible=false;parent.add(target)
  target.userData={title,press,secret};targets.push(target)
 }
 function find(x,y,ground=false){
  ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
  if(ground)return ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V())
  const results=ray.intersectObjects(targets,false)
  const first=results[0]
  if(!first)return null
  const secret=results.find(v=>v.object.userData.secret&&v.distance<=first.distance+.25)
  const candidate=secret||first
  for(const [px,pz,r] of blocks){
   if(r<1.5||(px===0&&pz===0))continue
   const v=ray.ray.intersectBox(new T.Box3(V(px-r*.75,0,pz-r*.75),V(px+r*.75,2.9,pz+r*.75)),V())
   if(v&&v.distanceTo(camera.position)<candidate.distance-.3)return null
  }
  return candidate.object.userData
 }
 const places=[
  ['圣诞广场',[0,4.25,13.7],[0,2.58,0]],
  ['平安夜邮局',[-1.2,2.29,5.99],[-3.62,1.09,1.62]],
  ['树下的礼物',[-.36,1.59,5.93],[0,.821,1.56]],
  ['雪人和小兔',[1.31,1.8,6.56],[3.625,1.49,1.737]],
  ['月光冰场',[1.673,3.392,-3.96],[0,.641,-9.12]],
  ['林间篝火',[.63,2.42,5.65],[0,.81,9.91]],
  ['圣诞雪橇',[11.92,2.4,-.59],[10.55,.765,-5.24]],
  ['俯瞰雪镇',[9.1,18.4,18.9],[0,0,0]]
 ]
 function map(on=false){$('places').hidden=!on;$('maptoggle').setAttribute('aria-expanded',on)}
 $('maptoggle').onclick=()=>map($('places').hidden)
 function walkLabel(){
  $('mode').textContent=walking?'环绕':'步行';document.body.classList.toggle('walking',walking)
  $('walk').setAttribute('aria-pressed',walking);touch.set(0,0,0);keys.clear()
 }
 function travel(index){
  map();walking=false;walkLabel()
  const [,from,at]=places[index],d=V(...from).sub(V(...at))
  aim.set(...at);destR=d.length()
  destAngle=Math.asin(d.y/destR)
  destYaw=yaw+Math.atan2(sin(Math.atan2(d.x,d.z)-yaw),cos(Math.atan2(d.x,d.z)-yaw))
  $('hint').style.opacity=index?0:1
  move=.85
  showTip=false
 }
 places.forEach(([title],index)=>{
  const b=document.createElement('button')
  b.innerHTML='<small>0'+(index+1)+'</small>'+title
  b.onclick=()=>travel(index)
  $('places').append(b)
 })
 function walk(){
  walking=!walking;walkLabel();map()
  if(walking){
   const a=camera.position.clone()
   if(a.length()>12.3||a.y>6||Math.hypot(a.x,a.z)<2.57)a.set(sin(yaw)*5.92,1.62,cos(yaw)*5.92)
   a.y=1.62;aim.copy(a);destR=.001
   destAngle=cl(angle-.19,-.39,.24)
   avoid(aim)
   say(matchMedia('(pointer:coarse)').matches?'摇杆行走，拖动画面转头。':'用 WASD 行走，拖动转头，按 F 回到环绕。')
  }else{
   destAngle=cl(angle,.099,1.23);destR=4.13
   aim.add(V(-sin(yaw),0,-cos(yaw)).multiplyScalar(destR*cos(destAngle)))
   aim.y=1.31
  }
  move=.8;showTip=false;$('hint').style.opacity=0
 }
 function avoid(a){
  for(const [x,z,r] of blocks){
   const l=Math.hypot(a.x-x,a.z-z)
   if(l<r+.139){
    const b=Math.atan2(a.x-x,a.z-z)
    a.x=x+sin(b)*(r+.14);a.z=z+cos(b)*(r+.14)
   }
  }
 }
 function pan(dx,dy){
  const speed=radius*.0011
  aim.x+=(-dx*cos(yaw)-dy*sin(yaw))*speed;aim.z+=(dx*sin(yaw)-dy*cos(yaw))*speed
 }
 function zoom(delta){
  if(walking){aim.addScaledVector(V(sin(yaw),0,cos(yaw)),cl(delta*.004,-1,1));avoid(aim)}
  else destR=cl(destR*Math.exp(delta*.00112),Math.hypot(aim.x,aim.z)<.45?Math.max(1.4,3.27-.406*aim.y):.76,31)
 }
 function point(x,y){
  let pt=find(x,y,true)
  if(!pt||pt.length()>18)return
  if(walking){aim.x=pt.x;aim.z=pt.z;avoid(aim)}
  else{aim.copy(pt);aim.y=.739;destR=cl(destR*.64,2.75,6.42);destAngle=.307}
 }
 const HOLD_MS=850, HOLD_SLOP=6
 let holdTimer=null
 function stopHold(){
  if(holdTimer!==null)clearTimeout(holdTimer)
  holdTimer=null
 }
 function cancel(){stopHold();pointers.clear();keys.clear();touch.set(0,0,0);$('stick').firstChild.style.transform='';showTip=false;$('tip').hidden=true}
 window.addEventListener('blur',cancel)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()})
 canvas.onlostpointercapture=e=>{if(pointers.has(e.pointerId))cancel()}
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onwheel=e=>{stopHold();e.preventDefault();zoom(e.deltaY*(e.deltaMode===1?16:1));showTip=false;map();$('hint').style.opacity=0}
 canvas.onpointerdown=e=>{
  stopHold();map();showTip=false;canvas.setPointerCapture(e.pointerId)
  const p={x:e.clientX,y:e.clientY,drag:0,button:e.button}
  pointers.set(e.pointerId,p)
  if(pointers.size>1)pointers.forEach(v=>v.drag=11)
  else if(e.pointerType==='mouse'&&e.button===0&&e.buttons===1&&!e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!keys.size){
   const id=e.pointerId
   holdTimer=setTimeout(()=>{
    holdTimer=null
    if(pointers.get(id)!==p||!canvas.hasPointerCapture(id)||document.hidden||!$('film').hidden||document.querySelector('dialog[open]'))return
    lastTap=0
    ctx.show()
   },HOLD_MS)
  }
 }
 canvas.onpointerleave=()=>{showTip=false}
 canvas.onpointermove=e=>{
  const p=pointers.get(e.pointerId)
  mouseX=e.clientX;mouseY=e.clientY
  if(!p){showTip=e.pointerType==='mouse';return}
  const dx=mouseX-p.x,dy=mouseY-p.y
  if(holdTimer!==null){
   // Stay anchored at the press point so hand tremor neither rotates nor accumulates.
   if(e.buttons===1&&!e.shiftKey&&Math.hypot(dx,dy)<=HOLD_SLOP)return
   stopHold()
   p.drag=9
  }
  p.drag+=Math.abs(dx)+Math.abs(dy)
  if(pointers.size===2){
   const q=[...pointers.values()].find(v=>v!==p)
   const change=Math.hypot(p.x-q.x,p.y-q.y)-Math.hypot(mouseX-q.x,mouseY-q.y)
   zoom(change*4);if(!walking)pan(dx*.5,dy*.5)
  }else if((p.button===2||e.shiftKey)&&!walking)pan(dx,dy)
  else if(p.drag>3){
   destYaw-=dx*(walking?.0046:.0056)
   destAngle=cl(destAngle+dy*(walking?-.0046:.0043),walking?-1.39:-.66,1.49)
  }
  p.x=mouseX;p.y=mouseY
  if(p.drag>4)$('hint').style.opacity=0
 }
 canvas.onpointercancel=cancel
 canvas.onpointerup=e=>{
  stopHold()
  const p=pointers.get(e.pointerId);pointers.delete(e.pointerId)
  if(p&&p.drag<8&&!p.button){
   const obj=find(e.clientX,e.clientY)
   if(obj){obj.press(lastTime);lastTap=0}
   else if(lastTap&&performance.now()-lastTap<338){point(e.clientX,e.clientY);lastTap=0}
   else lastTap=performance.now()
  }
 }
 const stick=$('stick')
 stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
 stick.onpointermove=e=>{
  if(!stick.hasPointerCapture(e.pointerId))return
  const r=stick.getBoundingClientRect();touch.set(e.clientX-r.x-r.width/2,e.clientY-r.y-r.height/2,0).multiplyScalar(1/32).clampLength(0,1)
  stick.firstChild.style.transform='translate('+touch.x*30+'px,'+touch.y*30+'px)'
 }
 stick.onlostpointercapture=()=>{touch.set(0,0,0);stick.firstChild.style.transform=''}
 $('walk').onclick=walk;$('reset').onclick=()=>travel(0)
 $('snow').onclick=()=>{snowLevel=(snowLevel+1)%3;night.snow.geometry.setDrawRange(0,[0,7200,17400][snowLevel]);say(['雪停了。','小雪','大雪'][snowLevel])}
 $('dim').onclick=()=>{ctx.dim=!ctx.dim;$('dim').setAttribute('aria-pressed',ctx.dim);$('dim').title=ctx.dim?'恢复灯光':'调暗灯光';say(ctx.dim?'夜深了，灯光调暗一点。':'恢复暖光。')}
 $('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{say('当前浏览器未开启全屏支持。')}}
 $('help').onclick=()=>{map();cancel();$('guide').showModal()}
 document.querySelectorAll('dialog').forEach(o=>{
  o.querySelector('.close').onclick=()=>o.close()
  o.onclick=e=>{const b=o.getBoundingClientRect();if(e.target===o&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))o.close()}
 })
 ctx.letter=()=>{
  cancel();ctx.snapshot()
  $('photo').src=canvas.toDataURL('image/png');$('card').showModal()
 }
 $('save').onclick=async()=>{
  await $('photo').decode()
  const c=document.createElement('canvas'),img=$('photo')
  c.width=1584;const h=cl(Math.round(1480*img.naturalHeight/img.naturalWidth),672,1680)
  c.height=h+430;const g=c.getContext('2d')
  g.fillStyle='#ffefd3';g.fillRect(0,0,c.width,c.height)
  g.fillStyle='#192942';g.fillRect(49,49,1486,h+6)
  const k=Math.max(1480/img.naturalWidth,h/img.naturalHeight)
  g.save();g.beginPath();g.rect(52,52,1480,h);g.clip()
  g.drawImage(img,792-img.naturalWidth*k/2,52+h/2-img.naturalHeight*k/2,img.naturalWidth*k,img.naturalHeight*k);g.restore()
  g.fillStyle='#95352f';g.textAlign='center';g.font='italic 54px Georgia';g.fillText('Merry Christmas',792,h+142)
  g.font='44px STKaiti,KaiTi,serif';g.fillStyle='#302b37'
  const msg=document.querySelector('textarea').value.trim().replace(/\s+/g,' ')||'平安夜快乐！'
  let line='',y=h+239
  for(const ch of msg){if(g.measureText(line+ch).width>1350){g.fillText(line,792,y);line='';y+=63}line+=ch}
  g.fillText(line,792,y)
  const link=document.createElement('a');link.href=c.toDataURL('image/png');link.download='平安夜明信片.png';link.click();$('card').close();say('明信片已经做好了。')
 }
 window.addEventListener('keydown',e=>{
  stopHold()
  if(!$('film').hidden){if(e.key==='Escape')ctx.endFilm();return}
  if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey)return
  keys.add(e.code)
  if(e.repeat)return
  if(e.code==='KeyH')document.body.classList.toggle('clean')
  if(e.code==='KeyF')walk()
  if(e.code==='KeyR')travel(0)
  if(e.code==='Escape'){map();document.body.classList.remove('clean');if(walking)walk()}
  if(e.key==='+'||e.key==='=')zoom(-204);if(e.key==='-')zoom(204)
 })
 window.addEventListener('keyup',e=>keys.delete(e.code))
 const down=(a,b)=>+(keys.has(a)||keys.has(b))
 function tick(t,dt){
  lastTime=t;move=Math.max(0,move-dt)
  const forward=down('KeyW','ArrowUp')-down('KeyS','ArrowDown')-touch.y,right=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')+touch.x
  if(forward||right){
   const s=dt*(walking?2.88:4.11)*(keys.has('ShiftLeft')?1.75:1)/Math.max(1,Math.hypot(forward,right))
   aim.x+=s*(right*cos(yaw)-forward*sin(yaw));aim.z-=s*(forward*cos(yaw)+right*sin(yaw))
   if(walking)avoid(aim);$('hint').style.opacity=0;showTip=false
  }
  const len=Math.hypot(aim.x,aim.z)
  if(len>16){aim.x*=16/len;aim.z*=16/len}
  const k=1-Math.exp(-dt*(move>0?5.8:14.3))
  yaw+=(destYaw-yaw)*k;radius+=(destR-radius)*k;angle+=(destAngle-angle)*k;to.lerp(aim,k)
  if(!walking)destAngle=Math.max(destAngle,Math.asin(cl((.268-aim.y)/destR,-.984,.984)))
  const n=V(sin(yaw)*cos(angle),sin(angle),cos(yaw)*cos(angle))
  camera.position.copy(to).addScaledVector(n,radius);camera.position.y=Math.max(.245,camera.position.y)
  if(!walking&&to.length()<6.7&&Math.hypot(to.x,to.z)<1.99&&Math.hypot(camera.position.x,camera.position.z)<2.54&&camera.position.y<6.6){
   // Keep the near plane clear of branches when inspecting the tree.
   const safe=Math.max(.35,2.93-.374*camera.position.y)
   const flat=Math.hypot(camera.position.x,camera.position.z)
   if(flat<safe&&flat>0){
    camera.position.x*=safe/flat;camera.position.z*=safe/flat
   }
  }
  camera.lookAt(walking?camera.position.clone().sub(n):to)
  camera.fov=walking?66:cl(39/Math.min(camera.aspect,1),39,67)
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
  for(const {obj,x,z,h,r,halos} of ctx.occluders){
   const dx=x-camera.position.x,dz=z-camera.position.z
   const along=-sin(yaw)*dx-cos(yaw)*dz,lateral=Math.abs(dx*cos(yaw)-dz*sin(yaw))
   const near=Math.hypot(dx,dz)<r*1.16&&camera.position.y<h
   const between=lateral<r*1.25&&along>0&&along<radius*cos(angle)*.61&&camera.position.y-along*Math.tan(angle)<h+.23
   const visible=walking||!(near||between)
   if(obj.visible!==visible){obj.visible=visible;night.switchGlow(halos,visible)}
  }
  if(showTip&&!document.querySelector('dialog[open]')&&!pointers.size){
   const o=find(mouseX,mouseY);$('tip').hidden=!o
   if(o){
    $('tip').textContent=o.title
    $('tip').style.left=cl(mouseX+14,6,innerWidth-155)+'px';$('tip').style.top=cl(mouseY-38,5,innerHeight-37)+'px'
   }
   canvas.style.cursor=o?'pointer':'grab'
  }else{$('tip').hidden=true;canvas.style.cursor=pointers.size?'grabbing':'grab'}
 }
 return {tick,cancel}
}
export function fireworks(ctx){
 const pieces=[]
 ctx.burst=(pos,c,n=54,s=1)=>{
  const count=n,geo=new T.BufferGeometry(),loc=new Float32Array(count*3),velocity=[]
  for(let i=0;i<count;i++){
   const a=tau*rnd(),y=rnd()*2-1,f=Math.sqrt(1-y*y)
   velocity.push(V(f*sin(a),y+.29,f*cos(a)).multiplyScalar(s*(.68+1.81*rnd())))
  }
  geo.setAttribute('position',new T.BufferAttribute(loc,3))
  const m=new T.PointsMaterial({color:c,size:.098,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
  const stars=new T.Points(geo,m);stars.position.copy(pos);stars.frustumCulled=false
  ctx.world.add(stars);pieces.push({stars,velocity,age:0})
 }
 ctx.act.push((t,dt)=>{
  for(let i=pieces.length-1;i>=0;i--){
   const q=pieces[i],{stars,velocity}=q,a=q.age+=dt
   if(a>1.8){stars.removeFromParent();stars.geometry.dispose();stars.material.dispose();pieces.splice(i,1);continue}
   const positions=stars.geometry.attributes.position
   velocity.forEach((v,j)=>{const s=(1-Math.exp(-a*1.8))*.82;positions.setXYZ(j,v.x*s,v.y*s-.572*a*a,v.z*s)})
   positions.needsUpdate=true;stars.material.opacity=(1-a/1.8)**1.1
  }
 })
}
