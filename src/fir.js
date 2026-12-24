import {T,V,cl,pi,tau,sin,cos,pow,rnd,pick,group,mesh,bake,cyl,rod,tor,ball,box,bow,tube,star,red,cran,gold,ivory,green,wood,white} from './craft.js'

// Sculpt each skirt as a fluted surface. Ripples deepen toward the low tips.
function skirt(p,y,R,H,i,lobes,detail,snow){
 const offset=i*2.389,segments=lobes*detail
 const profile=snow?[[.20,-.016],[.02,.015],[0,.068],[.08,.095],[.21,.082],[.42,.056],[.66,.049],[.89,.046],[1,.043]]:
 [[0,-.13,.015],[.065,-.124,-.095],[.016,-.069,-.025],[0,0,0],[.045,.008,0],[.18,.009,0],[.43,.0,0],[.72,0,0],[1,0,0]]
 const pos=[],indices=[]
 for(let j=0;j<profile.length;j++){
  for(let l=0;l<segments;l++){
   const a=l*tau/segments,b=lobes*a+offset
   const ripple=cos(b)*.54+.22*cos(2*b+.65)+.16*sin(5*a+2*i)+.18*cos(7*a+i)
   let [v,add,dr=0]=profile[j]
   if(snow){
    const line=detail===4?.189+.092*cos(3*a+i)+.066*cos(b):.233+.126*cos(4*a+i)+.086*sin(7*a+i)+.047*cos(b)
    v=line+(1-line)*v
    dr=.052*(1-v)
   }
   const f=pow(1-v,1.65)
   const w=R*(.008+.992*pow(1-v,1.28)+dr+.092*f*ripple)
   const h=y+H*(v+add-f*(.091*ripple+.034*sin(3*a+offset)))
   pos.push(w*sin(a),h,w*cos(a))
   const k=j*segments+l,q=j*segments+(l+1)%segments
   if(j)indices.push(k-segments,q-segments,k,k,q-segments,q)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(indices);geo.computeVertexNormals()
 return geo
}
export function wildPine(p,night,x,z,h,distant=false){
 const tree=group(p,x,0,z);tree.scale.setScalar(h);tree.rotation.y=rnd()*tau
 cyl(tree,0x39283a,0,.2,0,.031,.048,.4,'far',7)
 const col=pick([0x1a4151,0x16414a,0x1c3b4f,0x254957])
 for(let i=0;i<4;i++){
  const r=.258-.048*i,y=.14+i*.186
  if(distant){
   cyl(tree,col,0,y+.137,0,0,r,.38,'far',8)
   cyl(tree,0xb5cae6,0,y+.202,0,0,r*.83,.32,'far',8)
  }else{
   if(!pineShapes[i])pineShapes[i]=[false,true].map(snow=>skirt(tree,y,r,.355,i,8,4,snow))
   mesh(tree,pineShapes[i][0],col,0,0,0,'far')
   mesh(tree,pineShapes[i][1],0xcbdaf2,0,0,0,'far')
  }
 }
 night.stain(x,z,h*.4,h*.39,.84)
 return tree
}
const pineShapes=[]
export function cane(p,x,y,z,s=1){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 const curve=new T.Curve()
 curve.getPoint=t=>{
  const h=t*1.51,a=(h-.93)/.184
  return h<.93?V(0,h,0):V(.184-.184*cos(a),.93+.184*sin(a),0)
 }
 const geo=new T.TubeGeometry(curve,88,.065,14,false)
 const v=geo.attributes.uv
 const pos=geo.attributes.position,idx=geo.index
 const parts=[[],[]]
 for(let i=0;i<idx.count;i+=3){
  const a=idx.getX(i),b=idx.getX(i+1),c=idx.getX(i+2)
  const u=(v.getX(a)+v.getX(b)+v.getX(c))/3,w=(v.getY(a)+v.getY(b)+v.getY(c))/3
  parts[Math.floor(u*15+w*2)%2].push(a,b,c)
 }
 for(let i=0;i<2;i++){const part=geo.clone();part.setIndex(parts[i]);mesh(g,part,i?red:ivory,0,0,0,'satin')}
 ball(g,ivory,0,0,0,.065,.052,.065,'satin',10)
 ball(g,red,.368,.93,0,.065,.055,.065,'satin',10)
 return g
}
export function wreath(p,x,y,z,r){
 const g=group(p,x,y,z)
 tor(g,0x154836,0,0,0,r,.23*r,'clay',24,true)
 for(let i=0;i<16;i++){
  const a=i*tau/16
  ball(g,i%2?0x197356:0x20533d,r*sin(a),r*cos(a),0,r*.29,r*.26,r*.29,'clay',8)
  if(i%2===0)ball(g,i%4?red:gold,r*sin(a),r*cos(a),r*.248,r*.125,r*.125,r*.125,'satin',8)
 }
 bow(g,0,r*.91,r*.32,.66*r);return g
}
export function centerpiece(ctx){
 const {world,night,hit,act,burst,say}=ctx
 const p=group(world)
 cyl(p,wood,0,.62,0,.153,.195,1.24)
 night.stain(0,0,2.92,2.92,.9);night.pool(0,0,4,.86)
 const base=[1.087,1.704,2.356,3.027,3.692,4.32,4.89]
 for(let i=0;i<7;i++){
  const R=2.05-.239*i,y=base[i],H=1.72-.105*i,L=17-i*2
  mesh(p,skirt(p,y,R,H,i,L,10,false),[0x094233,0x095240,0x0a4835,0x115d43,0x10503e,0x11634b,0x1e6451][i],0,0,0,'matte')
  mesh(p,skirt(p,y,R,H,i,L,10,true),0xd4e2ea,0,0,0,'matte')
  const count=Math.max(4,Math.round(R*6.3)),bulbs=Math.round(R*31+6),path=[]
  const thread=a=>{
   const f=.5+.5*cos(count*a+.85*i+.33)
   const h=.097+(.17+.046*R)*pow(f,.78),r=R*pow(1-h/H,1.28)+.151+.035*cos(a*L+i*2.389)
   return [r*sin(a),y+h,r*cos(a)]
  }
  for(let j=0;j<count*9;j++)path.push(thread(j*tau/(count*9)))
  tube(p,0xc89241,path,.013,'brass',count*11,true)
  for(let j=0;j<bulbs;j++){
   const a=j*tau/bulbs,pt=thread(a)
   const c=pick([0xffce6b,0xffedb6,0xffe5a2,0xffe6a5,0xffbd5a])
   ball(p,c,...pt,.036,.043,.036,'glow',8)
   night.glow(p,...pt,.445+rnd()*.16,0xff9526,.592)
  }
  for(let j=0;j<count;j++){
   const a=(j*tau-.85*i-.33)/count,r=R+.037,up=y-.028+rnd()*.123,s=.116+.073*rnd()
   const g=group(p,r*sin(a),up,r*cos(a));g.rotation.y=a
   rod(g,gold,[0,.058,0],[0,.267,-.31],.01,'brass')
   if((j+3*i)%7===0){
    bow(g,0,0,.03,.32).rotation.z=(rnd()-.5)*.49
   }else if((j+3*i)%6===1&&i<5){
    const hook=cane(g,-.103,-.325,.036,.435);hook.rotation.z=.33
   }else if((j+i)%5===2){
    star(g,0,0,.04,.191)
   }else{
    const col=pick([red,red,0xe0a034,0xb41625,0xffc05c,0xca2142])
    ball(g,col,0,-.04,0,s,s,s,'brass',18)
    cyl(g,gold,0,s-.022,0,.04,.043,.065,'brass',10)
    if(j%3===0)tor(g,0xffd484,0,-.05,0,s,.011,'brass',18)
   }
  }
 }
 const crown=group(world,0,6.13,0)
 cyl(p,gold,0,5.81,0,.032,.052,.41,'brass')
 const hot=new T.MeshStandardMaterial({color:gold,emissive:0xf77612,emissiveIntensity:.83,metalness:.42,roughness:.29})
 star(crown,0,0,0,.502,hot)
 for(const side of [-1,1]){
  const g=group(crown);g.rotation.y=side>0?0:pi
  star(g,0,0,.057,.34,0xffdf83,'glow')
  star(g,0,0,.099,.207,0xfff6cf,'glow')
 }
 night.glow(crown,0,0,0,2.34,0xffb442,.77)
 bake(p)
 let then=-11
 act.push(t=>{crown.rotation.y=.25*sin(.84*t)+tau*cl((t-then)/1.65)**.62})
 hit(world,[0,3,0],[1.61,2.73,1.61],'许个愿',wish)
 hit(world,[0,6.05,0],[.57,.55,.57],'点亮树顶星',wish)
 function wish(t){
  then=t;burst(V(0,6.2,0),0xffce55,105,1.9)
  for(let i=1;i<=4;i++)setTimeout(()=>burst(V((i%2?1:-1)*(2+2*rnd()),4.65+1.71*rnd(),-1-rnd()),[0xff8197,0x8fffe5,0xffbd58,0xffecbe][i-1],55,1.2),i*350)
  say('愿这一盏星光，照亮你回家的路。')
 }
}
