import {T,V,pi,tau,sin,cos,rnd,pick,cl,group,bake,mesh,cyl,tor,box,ball,rod,tube,star,bow,model,wood,white,ivory,red,gold,green,ink,cran,put} from './craft.js'
import {wreath,cane} from './fir.js'
export function apple(p,x,y,z,r){
 const g=group(p,x,y,z);g.scale.setScalar(r)
 const a=[]
 for(let i=0;i<=23;i++){
  const t=i*pi/23
  a.push(new T.Vector2(sin(t)*(1-.12*cos(t)),-cos(t)+.21*cos(t)**13))
 }
 mesh(g,new T.LatheGeometry(a,28),0xde2134,0,0,0,'satin')
 rod(g,wood,[0,.69,0],[.142,1.49,.001],.079,'clay',.048)
 ball(g,0x71a747,.469,1.262,.014,.529,.19,.088,'satin',11).rotation.z=.35
 ball(g,0xffcf8e,-.44,.514,.752,.102,.142,.034,'satin',10).rotation.z=-.41
 return g
}
export function present(p,x,y,z,w,h,d,c,r,angle=0){
 const g=group(p,x,y,z);g.rotation.y=angle
 box(g,c,0,h*.46,0,w,h*.92,d,.032)
 const lid=group(g,0,h*.922,0)
 box(lid,c,0,0,0,w*1.045,h*.22,d*1.045,.027,'satin')
 for(let j=0;j<2;j++){
  const a=group(g),b=group(lid);a.rotation.y=b.rotation.y=pi/2*j
  const D=j?w:d
  box(a,r,0,h*.426,0,w*.177,h*.844,D+.014,.004,'satin')
  box(b,r,0,.004,0,w*.189,h*.231,D*1.064,.005,'satin')
 }
 const knot=bow(lid,0,h*.157,0,w*.56,r);knot.rotation.x=-.31
 return {g,lid}
}
export function rabbit(p,x,y,z,s){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 ball(g,ivory,0,.32,0,.265,.32,.268)
 ball(g,ivory,0,.637,.063,.283,.25,.253)
 for(const i of [-1,1]){
  const e=group(g,.108*i,.789,.015);e.rotation.z=-i*.214
  ball(e,ivory,0,.222,0,.09,.25,.074)
  ball(e,0xea9498,0,.243,.034,.054,.177,.043)
  ball(g,ink,.11*i,.636,.289,.027)
  ball(g,ivory,.148*i,.091,.129,.107,.087,.154)
 }
 ball(g,0xe68176,0,.574,.315,.036,.025,.024)
 ball(g,ivory,0,.239,-.271,.109)
 return g
}
export function toys(ctx){
 const {night,world,act,hit,say,burst,block}=ctx
 const p=group(world)
 const post=model(p,'post',-3.42,0,1.8)
 post.rotation.y=.27;post.scale.setScalar(1.09)
 wreath(post,0,.937,.342,.132)
 night.stain(-3.42,1.8,.79,.72,.89);block(-3.42,1.8,.42)
 hit(world,[-3.42,.95,1.8],[.53,1.09,.53],'写一张明信片',ctx.letter)
 const basket=group(p,-1.51,0,1.747)
 cyl(basket,0xaa572b,0,.226,0,.528,.424,.452,'clay',22)
 for(let i=0;i<22;i++){
  const a=i*tau/22
  const sl=group(basket);sl.rotation.y=a
  box(sl,i%2?0xb87841:0xcd8245,0,.224,.465,.133,.437,.053,.013).rotation.x=.179
 }
 for(const h of [.069,.224,.408])tor(basket,h===.224?cran:0x633125,0,h,0,.452+h*.214,.023)
 const arc=[]
 for(let i=0;i<=24;i++)arc.push([.49*cos(i*pi/24),.391+.694*sin(i*pi/24),-.048])
 tube(basket,0xb66a39,arc,.036)
 bow(basket,.131,.347,.564,.259)
 const fruit=group(world,-1.51,0,1.747)
 for(let j=0;j<5;j++)apple(fruit,.295*sin(tau*j/5),.503+rnd()*.061,.294*cos(tau*j/5),.201).rotation.z=(rnd()-.5)*1.2
 const best=apple(fruit,-.057,.741,.026,.234);best.rotation.z=-.24
 let appleTime=-5
 hit(world,[-1.51,.53,1.75],[.622,.646,.622],'摘一颗平安果',t=>{
  appleTime=t;say('送你一颗平安果，愿你岁岁平安。')
  burst(V(-1.51,1.06,1.75),0xff7975,40,.79)
 })
 act.push(t=>{const u=cl((t-appleTime)/2.46),f=sin(pi*u)
  best.position.y=.741+f*.984;best.position.z=.026+f*.71
  best.scale.setScalar(.234*(1+f*.74));best.rotation.y=tau*u
 })
 night.stain(-1.51,1.747,.78,.777,.78)
 for(const [x,z,w,h,c,r] of [[-.67,1.582,.747,.632,green,gold],[.014,1.37,.71,.716,ivory,red],[.765,1.629,.702,.636,red,gold],[.105,2.263,.688,.481,red,ivory],[.866,2.239,.463,.43,0x1a796d,red],[-.657,2.277,.445,.364,0xe0a45f,red],[-1.886,.517,.682,.735,red,ivory],[1.89,.392,.79,.89,green,gold],[1.88,-.5,.75,.735,cran,gold],[-1.882,-.596,.779,.51,0x407694,ivory],[-.94,-1.82,.735,.848,red,gold],[.02,-2.09,.83,.64,green,ivory],[.98,-1.894,.828,.885,ivory,red]]){
  const {g,lid}=present(world,x,0,z,w,h,w*.827,c,r,(rnd()-.5)*.64)
  const surprise=star(g,0,h*.46,0,w*.26,0xffcf54,'glow')
  night.stain(x,z,w*1.057,w*.945,.81)
  let then=-5
  hit(world,[x,h*.557,z],[w*.711,h*.777,w*.69],'拆开礼物',t=>{
   then=t;burst(V(x,h+.3,z),0xffd677,43,1)
   say(pick(['拆到一枚星星，留给下一个愿望。','今晚的好运，已经替你装好了。','这份礼物叫「明天可以睡个懒觉」。','一张有效期无限的拥抱券。']))
  })
  act.push(t=>{const u=cl((t-then)/3.35),f=sin(pi*u)**.58
   lid.position.y=h*.922+f*w*.99;lid.rotation.z=f*.49;lid.position.x=f*w*.53
   surprise.position.y=h*.46+f*(h*.67+.213);surprise.rotation.y=tau*2*u
  })
 }
 const candy=group(world,1.535,0,1.894)
 for(const i of [-1,1]){
  const o=cane(candy,.124*i,0,0,1.069);o.rotation.y=i===1?0:pi;o.rotation.z=-.246
 }
 bow(candy,0,.52,.128,.257)
 night.stain(1.535,1.894,.68,.465,.72)
 let twirl=-7
 hit(world,[1.535,.64,1.894],[.762,.767,.559],'转动拐杖糖',t=>{
  twirl=t;burst(V(1.54,1,1.89),0xffb1a0,35,1.12);say('薄荷味的雪，接住了吗？')
 })
 act.push(t=>{const u=cl((t-twirl)/1.58);candy.rotation.y=tau*u*u*(3-2*u);candy.position.y=.427*sin(pi*u)})
 // The snowman's bottom button is an actual, pickable brass-rimmed object.
 const man=group(world,3.472,0,1.716);man.rotation.y=-.57
 const body=group(man)
 ball(body,white,0,.622,0,.761,.741,.725,'snow',28)
 ball(body,white,0,1.359,0,.583,.584,.554,'snow',26)
 const head=group(man,0,2.098,0)
 ball(head,white,0,0,0,.533,.505,.509,'snow',28)
 for(const i of [-1,1]){
  ball(head,ink,i*.171,.045,.483,.053,.067,.041,'satin')
  ball(head,white,i*.171-.012,.068,.516,.014)
  ball(head,0xf4a1a1,i*.29,-.063,.422,.087,.04,.025).rotation.y=i*.51
  rod(body,wood,[.439*i,1.324,0],[.939*i,1.784,.015],.055,'clay',.037)
  rod(body,wood,[.828*i,1.671,.012],[.844*i,1.89,.024],.036,'clay',.016)
  rod(body,wood,[.862*i,1.706,.012],[1.04*i,1.712,-.034],.037,'clay',.017)
 }
 rod(head,0xff7225,[0,-.021,.46],[.033,.001,.821],.096,'satin',.012,16)
 for(let i=-2;i<=2;i++)ball(head,ink,i*.078,-.187+.015*i*i,.471,.0178)
 const hat=group(head,0,.287,0);hat.rotation.z=-.188
 ball(hat,red,0,.167,0,.47,.373,.45)
 for(let j=0;j<46;j++){
  let a=j*tau/46
  ball(hat,cran,.45*sin(a),.01,.45*cos(a),.063,.096,.063,'clay',8)
 }
 tor(hat,ivory,0,.224,0,.454,.028)
 ball(hat,ivory,.066,.581,.007,.152)
 tor(body,red,0,1.773,0,.422,.135)
 const scarf=group(body,.19,1.721,.449);scarf.rotation.z=.144
 tube(scarf,red,[[0,0,0],[.019,-.272,.068],[.027,-.678,.122]],.125)
 for(const y of [-.369,-.498,-.634])tor(scarf,ivory,.021,y,.014-y*.159,.118,.016)
 for(let i=-2;i<=2;i++)rod(scarf,cran,[i*.043,-.669,.121],[i*.046,-.793,.15],.023)
 for(const [y,z] of [[1.507,.539],[1.209,.543],[.852,.697]]){
  ball(body,ink,-.051,y,z,.077,.077,.055,'satin')
 }
 const button=group(man,-.051,.553,.72)
 tor(button,0xab8757,0,0,.033,.064,.011,'brass',20,true)
 ball(button,ink,0,0,0,.077,.077,.049,'satin')
 for(let i of [-1,1])ball(button,0xffca7d,i*.021,0,.049,.008)
 bake(body);bake(head);night.stain(3.472,1.716,1.22,1.18,.83);block(3.47,1.716,.735)
 hit(button,[0,0,.037],[.107,.107,.088],'…',ctx.show,true)
 let nod=-3
 hit(man,[0,1.346,-.036],[.766,1.473,.664],'和雪人打招呼',t=>{nod=t;burst(V(3.49,2.82,1.72),0xd7f4ff,52,1.2);say('雪人悄悄说，最下面那颗纽扣有点痒。')})
 act.push(t=>{head.rotation.z=.049*sin(1.6*t)+sin(cl((t-nod)/1.75)*pi*4)*.23;head.rotation.y=.113*sin(.94*t)})
 const bunny=rabbit(world,4.087,0,2.474,.645)
 bunny.rotation.y=-.646;bake(bunny);night.stain(4.087,2.474,.382,.362,.81)
 let hop=-9
 hit(world,[4.087,.39,2.474],[.291,.476,.269],'摸摸小兔',t=>{hop=t;say('小兔的耳朵里，藏着第一片雪。')})
 act.push(t=>{const f=cl((t-hop)/1.71);bunny.position.y=Math.abs(sin(f*pi*3))*.337*(1-f*.59);bunny.rotation.y=-.646+.917*sin(tau*f)})
 block(0,0,2.31)
 bake(p)
}
export function train(ctx){
 const {world,night,hit,say,act}=ctx
 const p=group(world),R=3.055
 for(const r of [R-.154,R+.154]){
  tor(p,0x664239,0,.048,0,r,.035,'clay',128)
  tor(p,0xc18f52,0,.068,0,r,.019,'brass',128)
 }
 for(let i=0;i<96;i++){
  const a=i*tau/96
  box(p,wood,R*sin(a),.006,R*cos(a),.094,.048,.518,.011).rotation.y=a
  night.stain(R*sin(a),R*cos(a),.375,.37,.475)
 }
 bake(p)
 const set=group(world)
 let go=true,angle=-1.25
 const wheels=[]
 for(let j=0;j<4;j++){
  const car=group(set),a=-j*.331
  car.rotation.y=a;car.position.set(R*sin(a),.064,R*cos(a));car.scale.setScalar(.793)
  const fixed=group(car)
  if(!j){
   model(fixed,'train');night.plume(car,.32,.949,0,.468)
  }else{
   box(fixed,0x604135,0,.25,0,.953,.132,.518,.029)
   box(fixed,[0,cran,green,red][j],0,.345,0,.903,.179,.479,.035)
   box(fixed,gold,0,.436,0,.935,.045,.49,.012,'brass')
   present(fixed,-.187,.431,0,.378,.331,.349,j===1?0x2d735a:ivory,red,.08)
   present(fixed,.229,.436,0,.294,.252,.321,j===3?green:red,gold,-.11)
  }
  for(const side of [-1,1])for(const x of (j?[-.29,.29]:[-.353,0,.353])){
   const wheel=group(car,x,.157,side*.209)
   cyl(wheel,ink,0,0,0,.156,.156,.086,'satin',17).rotation.x=pi/2
   cyl(wheel,red,0,0,side*.05,.122,.122,.032,'satin',16).rotation.x=pi/2
   ball(wheel,gold,0,0,side*.066,.046,.046,.025,'brass',9)
   rod(wheel,gold,[-.105,0,.075*side],[.105,0,.075*side],.014,'brass')
   wheels.push(wheel)
  }
  bake(fixed)
  hit(car,[0,.476,0],[.717,.613,.39],'启停小火车',()=>{go=!go;say(go?'开往平安夜的小火车，出发。':'小火车到站了，再点一下就出发。')})
 }
 set.traverse(o=>o.castShadow=false)
 act.push((t,dt)=>{if(go)angle+=dt*.236;set.rotation.y=angle;for(const w of wheels)w.rotation.z=-angle*R/.124})
}
