import {T,V,pi,tau,sin,cos,cl,rnd,pick,group,bake,mesh,cyl,tor,box,ball,rod,tube,star,bow,model,wood,white,ivory,red,gold,green,ink,cran,put} from './craft.js'
import {wreath,wildPine} from './fir.js'
const brown=0x522932,warm=0xffc476
export function village(ctx){
 const {night,world,act,block,hit,say,burst}=ctx,p=group(world)
 function lamp(x,z,s=1){
  const base=model(p,'lamp',x,0,z);base.scale.setScalar(s)
  night.glow(base,0,2.89,0,2.42*s,0xff9e38,.79);night.pool(x,z,2.96*s,.66);night.stain(x,z,.51,.49,.76)
  if(s>.82){
   wreath(base,0,2.03,.094,.235)
   tor(base,red,0,1.98,0,.077,.028)
  }
  block(x,z,.23)
 }
 function fairy(p,x,y,z,size=.047){
  ball(p,0xffd391,x,y,z,size,size,size,'glow',7)
  night.glow(p,x,y,z,size*11,0xff9537,.54)
 }
 function cabin(x,z,a,s,col,style=0,far=false){
  const start=night.glowCount(),g=group(far?p:world,x,0,z);g.rotation.y=a;g.scale.setScalar(s)
  const w=3.4,D=3.16,Y=2.51,top=4.12
  const roof=pick([0x572838,0x264355,0x492336,0x94343a])
  const paint=pick([0x1b514f,cran,0x235064])
  const post=0x573038
  const lit=pick([0xffaf58,0xffd696,0xffc46f])
  box(g,col,0,Y/2,0,w,Y,D)
  box(g,post,0,.19,0,w+.1,.38,D+.09)
  const tri=new T.Shape()
  tri.moveTo(-1.7,Y-.02);tri.lineTo(1.7,Y-.02);tri.lineTo(0,top);tri.closePath()
  mesh(g,new T.ExtrudeGeometry(tri,{depth:D,bevelEnabled:false}),col,0,0,-D/2)
  for(const side of [-1,1]){
   const r=group(g,side*1.02,3.216,0);r.rotation.z=-side*.765
   box(r,roof,0,0,0,3.05,.225,3.92,.034)
   box(r,white,0,.188,0,3.14,.262,4,.1,'snow')
   if(!far)for(let i=0;i<9;i++){
    ball(r,white,side*1.46,.14,-1.7+.42*i,.127+rnd()*.104,.14+rnd()*.075,.29,'snow',8)
    fairy(r,side*1.46,-.161,-1.6+i*.40,.043)
   }
  }
  box(g,brown,.94,3.84,-.64,.506,1.68,.5)
  box(g,brown,.94,4.61,-.64,.645,.174,.638,.025)
  box(g,white,.94,4.734,-.64,.679,.154,.69,.067,'snow')
  if(!far)night.plume(world,...g.localToWorld(V(.94,4.76,-.64)).toArray(),s*.83)
  function windowPane(f,x,y,w,h,trim){
   box(f,post,x,y,0,w+.159,h+.155,.109)
   box(f,lit,x,y,.059,w,h,.026,0,'glow')
   box(f,post,x,y,.09,.05,h,.069)
   box(f,post,x,y+.073,.091,w,.045,.068)
   if(trim){
    box(f,wood,x,y-h/2-.09,.086,w+.25,.125,.24,.022)
    box(f,white,x,y-h/2-.009,.132,w+.26,.094,.189,.04,'snow')
    for(const side of [-1,1])box(f,paint,x+side*(w*.5+.156),y,0,.17,h+.04,.106,.019)
   }
   night.glow(f,x,y,.23,2.53*s,0xff8721,.54)
   const v=f.localToWorld(V(x,0,.49))
   night.pool(v.x,v.z,s*1.85,.4)
  }
  for(let i=0;i<4;i++){
   const f=group(g);f.rotation.y=i*pi/2;const face=group(f,0,0,i%2?1.704:1.583)
   if(!far){
    const beam=i%2?1.56:1.67
    for(let j=0;j<10;j++){
     const y=.454+j*.194
     box(face,0x864939,0,y,.001,beam*2,.016,.016)
    }
    if(i%2===0)for(const sign of [-1,1]){
      rod(face,post,[sign*.698,2.48,.074],[sign*1.252,2.899,.074],.068,'clay',.068,6)
      box(face,wood,sign*.594,2.957,.028,.093,1.008,.111)
    }
   }
   for(const side of [-1,1]){
    windowPane(face,side*1.054,1.34,.59,.8,!far)
    box(face,post,side*(i%2?1.54:1.669),1.3,0,.143,2.6,.14)
   }
   if(i%2===0){
    box(face,post,0,2.45,0,w,.179,.132)
    cyl(face,post,0,3.11,.054,.394,.394,.133,'clay',24).rotation.x=pi/2
    cyl(face,lit,0,3.11,.13,.294,.294,.027,'glow',24).rotation.x=pi/2
    box(face,post,0,3.11,.166,.056,.61,.055);box(face,post,0,3.11,.166,.61,.056,.055)
    night.glow(face,0,3.1,.232,1.3*s,0xff9132,.37)
   }
   if(i===0){
    box(face,post,0,.99,.028,.939,2,.167,.05)
    box(face,paint,0,.946,.131,.787,1.87,.097,.035)
    ball(face,gold,.27,.858,.214,.061,.061,.061,'brass',10)
    box(face,post,0,.11,.339,1.17,.214,.592,.036)
    if(!far)wreath(face,0,1.41,.202,.216)
    const v=face.localToWorld(V(0,0,.9));night.pool(v.x,v.z,1.72*s,.41)
   }
   if(!far&&i%2===0)for(const side of [-1,1]){
    const pts=[]
    for(let j=0;j<=10;j++){
     const u=j/10,X=side*(2*u),Y=4.062-1.923*u-.11*sin(u*pi)
     pts.push([X,Y,.398]);fairy(face,X,Y,.409,.046)
    }
    tube(face,0x224539,pts,.047,'clay',12)
    for(let j=0;j<7;j++)ball(face,white,side*(.15+j*.316),.013,.193+rnd()*.075,.42,.15+rnd()*.221,.36,'snow',8)
   }
  }
  for(const side of [-1,1])box(g,white,side*1.719,.04,0,.395,.197,D+.4,.091,'snow')
  if(!far)ctx.occluders.push({obj:bake(g),x,z,h:4.4*s,r:2.28*s,halos:[start,night.glowCount()]})
  night.stain(x,z,s*3.66,s*3.55,.87,-a);block(x,z,1.97*s)
 }
 cabin(-6.84,-3.1,.57,1.16,0xa25036)
 cabin(6.78,-3.8,-.62,1.23,0x99503e)
 cabin(-8.9,3.73,1.93,1,0x784749)
 cabin(8.32,4.14,-1.97,1.04,0xb46a49)
 cabin(-5.4,12.96,2.65,1.02,0x985842)
 cabin(5.34,13.11,-2.6,1.18,0x93463b)
 cabin(-4.97,-12.68,.37,.87,0xca7750)
 cabin(5.49,-13.78,-.27,1,0x9c5547)
 for(let i=0;i<15;i++){
  const a=(i+.4)*tau/15,R=19.8+rnd()*3
  cabin(R*sin(a),R*cos(a),a+pi,.63+.35*rnd(),pick([0x713847,0x7e4842,0xb66048]),0,true)
 }
 function forest(x,z,h){
  const tree=wildPine(world,night,x,z,h);ctx.occluders.push({obj:tree,x,z,h,r:h*.226,halos:[0,0]});block(x,z,h*.165)
  for(let i=0;i<3;i++)ball(p,0xd4e4f7,x+rnd()*.86-.43,.05,z+.17+rnd()*.57,.49,.222,.469,'snow',8)
 }
 for(const item of [[-4.45,-1.36,3.97],[4.53,-1.79,4.31],[-3.9,-5.37,4.46],[3.47,-6,3.74],[-5.44,4.48,4.52],[5.4,5.17,3.96],[7.53,.02,4.13],[-8,-.03,5.78],[-2.88,-13.82,5.3],[2.62,-14.35,4.9],[.1,-15.6,5.33],[8.1,-9.88,6.43],[-7.84,-9,4.74],[3.43,10.28,4.22],[-3.05,10.64,4.08],[.52,14.77,4.52],[9.78,9.76,6.28],[-10.13,10.24,5.95]])forest(...item)
 for(let i=0;i<70;i++){
  const a=rnd()*tau,R=14.7+rnd()*4.6
  wildPine(p,night,R*sin(a),R*cos(a),2.15+rnd()*4.26)
 }
 for(let i=0;i<310;i++){
  const a=rnd()*tau,R=23+rnd()*10.6
  wildPine(p,night,R*sin(a),R*cos(a),2.0+rnd()*4.1,true)
 }
 for(let i=0;i<66;i++){
  const a=i*2.396,R=32+rnd()*24,h=4.31+8.1*rnd(),r=6+rnd()*9.22
  const m=group(p,R*sin(a),-1.2,R*cos(a))
  m.rotation.y=a
  const geo=new T.ConeGeometry(r,h,13,7),att=geo.attributes.position
  for(let j=0;j<att.count;j++){
   const y=att.getY(j),x=att.getX(j),z=att.getZ(j),u=y/h+.5
   const f=1+.085*sin(x*1.529+z+2*a)+.15*cos(z*1.48+x+a)
   att.setXYZ(j,x*f+.2*r*u*sin(a),y+(1-u)*.71*sin(z*2.01+x),z*f)
  }
  geo.computeVertexNormals();mesh(m,geo,0x506594,0,h*.5,0,'far')
  cyl(m,0x7f97bf,.185*r*sin(a),h*.88,0,.069,r*.281,h*.254,'far',7)
 }
 lamp(-5.08,1.18,1.07);lamp(5.21,1.14,1.024)
 for(const [x,z] of [[3.94,-5],[-3.83,-5],[3.38,9.35],[-3.38,9.35],[-3.34,-11.22],[3.34,-11.22],[7.1,8.18],[-7.1,8.18]])lamp(x,z,.76)
 for(let j=0;j<2;j++){
  const z=j===1?9.35:-11.22
  for(let i=0;i<=32;i++){
   const x=(i/16-1)*3.38,y=1.74+.41*(x/3.38)**2
   fairy(p,x,y,z,.039)
  }
  tube(p,ink,[[-3.38,2.14,z],[0,1.74,z],[3.38,2.14,z]],.012,'clay',32)
 }
 function fence(x,z,a,n){
  const f=group(p,x,0,z);f.rotation.y=a
  for(let j=0;j<=n;j++){
   const X=j*1.25
   box(f,wood,X,.391,0,.14,.858,.14,.024)
   ball(f,white,X,.844,0,.127,.082,.122,'snow',9)
   if(j<n){
    for(const y of [.274,.65])box(f,wood,X+.625,y,0,1.23,.117,.091,.014)
    box(f,white,X+.625,.736,0,1.18,.076,.128,.036,'snow')
   }
   const v=f.localToWorld(V(X,0,0));night.stain(v.x,v.z,.29,.28)
   block(v.x,v.z,.17)
  }
 }
 fence(-4.42,-4.62,0,2);fence(1.92,-4.62,0,2)
 fence(-4.64,7.6,0,2);fence(2.14,7.6,0,2)
 fence(-3.77,-13.1,0,6)
 for(let i=0;i<150;i++){
  const a=rnd()*tau,r=4.96+rnd()*12
  if(Math.abs(sin(a))<.36)continue
  const x=sin(a)*r,z=cos(a)*r
  if(Math.abs(x)<5.1&&Math.abs(z)<4.86)continue
  ball(p,0xd4e1fc,x,-.128,z,.31+rnd()*.84,.21+rnd()*.31,.3+rnd()*.47,'snow',9)
 }
 for(let i=0;i<21;i++){
  const z=3.6+i*.29,x=-1.5-.8*sin(z*1.05)+(i%2?.119:-.119)
  night.stain(x,z,.095,.167,.46,-.43*cos(z))
 }
 bake(p)
}
