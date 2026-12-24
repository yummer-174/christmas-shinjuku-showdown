import {T,V,pi,tau,sin,cos,rnd,cl,group,bake,mesh,cyl,tor,box,ball,rod,tube,star,bow,model,wood,white,ivory,red,gold,green,ink,cran,put} from './craft.js'
import {present} from './toys.js'

export function outings(ctx){
 const {world,night,act,hit,block,burst,say}=ctx
 const p=group(world)
 function bench(x,z,angle){
  const g=group(p,x,0,z);g.rotation.y=angle
  for(const i of [-1,1]){
   box(g,ink,i*.714,.244,0,.11,.5,.56,.024)
   box(g,ink,i*.714,.677,-.264,.102,.648,.084,.022).rotation.x=-.089
  }
  for(let i=0;i<3;i++){
   box(g,0xae593c,0,.479,i*.196-.204,1.87,.085,.176,.022)
   box(g,0xa55239,0,.642+.177*i,-.201-i*.016,1.87,.142,.091,.025)
  }
  box(g,white,0,1.095,-.235,1.91,.092,.151,.041,'snow')
  night.stain(x,z,1.41,.77,.766,-angle);block(x,z,.77)
 }
 const pond=group(p,0,0,-9.12)
 cyl(pond,0x8fc7e0,0,.008,0,3.25,3.25,.055,'satin',72)
 for(let j=0;j<63;j++){
  const a=tau*j/63
  ball(pond,white,sin(a)*3.29,-.046,cos(a)*3.29,.232+rnd()*.27,.091+rnd()*.132,.302+rnd()*.25,'snow',10)
 }
 for(let j=0;j<36;j++){
  const a=tau*rnd(),r=.7+2.12*rnd(),arc=[]
  for(let l=0;l<10;l++){const t=a+l*.057;arc.push([sin(t)*r,.039,cos(t)*r])}
  tube(pond,0x9ac5e6,arc,.004+rnd()*.005,'glow',10)
 }
 const penguin=group(world,0,0,-9.12),body=group(penguin)
 ball(body,0x16243f,0,.611,0,.473,.551,.386)
 ball(body,ivory,0,.532,.171,.388,.455,.269)
 ball(body,0x182741,0,1.184,0,.473,.454,.434)
 for(const i of [-1,1]){
  ball(body,ivory,.145*i,1.18,.294,.241,.261,.139)
  ball(body,ink,.16*i,1.195,.428,.046,.055,.034)
  ball(body,white,.16*i-.009,1.221,.455,.013)
  ball(body,0x142645,.546*i,.766,-.06,.137,.342,.152).rotation.z=i*1.32
  box(body,0x883521,i*.206,.177,.015,.273,.175,.392,.076)
  box(body,0xadb9d4,i*.206,.083,.023,.053,.083,.427,.022,'brass')
 }
 ball(body,0xff9124,0,1.095,.451,.127,.066,.106)
 tor(body,red,0,.958,0,.345,.104)
 box(body,red,-.506,.949,-.334,.766,.133,.079,.037).rotation.y=-.619
 ball(body,0x1a8266,0,1.525,0,.39,.267,.372)
 tor(body,ivory,0,1.486,0,.37,.058)
 ball(body,red,0,1.835,0,.105)
 bake(body);body.traverse(o=>o.castShadow=false)
 const shade=mesh(penguin,new T.CircleGeometry(.49,22),new T.MeshBasicMaterial({color:0x152548,transparent:true,opacity:.27,depthWrite:false}),0,.047,0)
 shade.rotation.x=-pi/2;shade.castShadow=false
 let spin=-5
 hit(penguin,[0,.889,0],[.657,.98,.603],'企鹅花样滑冰',t=>{spin=t;burst(penguin.position.clone().add(V(0,1,0)),0xa3fbff,46,1.4);say('这次转了三圈半，落地满分！')})
 act.push(t=>{
  const a=t*.545,f=cl((t-spin)/2.528)
  penguin.position.set(1.91*sin(a),0,-9.12+1.49*cos(a))
  penguin.rotation.y=Math.atan2(1.91*cos(a),-1.49*sin(a))
  body.rotation.y=tau*3.5*f+(f===1?pi*cl((t-spin-2.528)*1.89):0);body.position.y=.66*sin(f*pi)
  body.rotation.z=.159+.141*sin(t*3.82)
 })
 bench(-4.35,-8.89,pi/2);bench(4.49,-9.1,-pi/2)
 // Fire circle across the square
 const pit=group(p,0,0,9.91)
 for(let i=0;i<12;i++){
  const a=tau*i/12
  ball(pit,i%2?0x68535b:0x61576a,.731*sin(a),.108,.731*cos(a),.252,.179,.228,'clay',10)
 }
 for(let i=0;i<6;i++){
  const a=tau*i/6
  rod(pit,wood,[.61*sin(a),.168,.61*cos(a)],[-.129*sin(a),.692,-.129*cos(a)],.104)
 }
 for(let i=0;i<3;i++){
  const g=group(pit);g.rotation.y=tau*i/3-.42
  rod(g,wood,[1.25,.105,0],[.61,1.022,0],.031)
  rod(g,ivory,[.68,.946,0],[.545,1.118,0],.087)
 }
 const flames=group(world,0,.208,9.91)
 for(let i=0;i<12;i++){
  const a=tau*i/12,r=.1+rnd()*.314
  const o=ball(flames,i%2?0xff942f:0xffcc5d,r*sin(a),.34,r*cos(a),.153,.462,.142,'glow',9)
  o.rotation.z=sin(a)*.35
 }
 const fireLight=put(world,new T.PointLight(0xff822a,4.4,5.1,1.87),0,1,9.91)
 night.stain(0,9.91,1.43,1.44,.812);night.pool(0,9.91,3.141,.983);night.plume(world,0,.87,9.91,.877)
 night.glow(world,0,.833,9.91,3.228,0xff7423,.814)
 bench(-2.151,9.95,pi/2);bench(2.151,9.95,-pi/2)
 block(0,9.91,.92)
 let fire=-5
 hit(world,[0,.65,9.91],[1.103,1.27,1.103],'添一把柴',t=>{fire=t;burst(V(0,.872,9.91),0xffb83f,74,1.24);say('棉花糖烤好了，小心烫。')})
 act.push(t=>{const big=sin(cl((t-fire)/4)*pi)
  flames.children.forEach((o,i)=>{o.scale.y=.294+big*.311+.135*cos(6*t+i)+.092*sin(t*9+3*i);o.position.y=o.scale.y})
  fireLight.intensity=4.73+.424*sin(t*6)+.69*cos(t*9.5)+6*big
 })
 // Sleigh loaded with presents by the east lane
 const sleigh=group(p,10.55,0,-5.24);sleigh.rotation.y=.86
 for(const side of [-1,1]){
  const s=group(sleigh,0,0,side*.576)
  tube(s,gold,[[-1.3,.115,0],[.763,.115,0],[1.288,.361,0],[1.335,.623,0],[1.081,.623,0],[1.113,.49,0]],.061,'brass')
  for(const x of [-.734,.734])rod(s,gold,[x,.118,0],[x,.446,0],.049,'brass')
  box(s,red,-.169,.72,0,1.87,.623,.113,.058)
  box(s,red,-.918,1.056,0,.452,.731,.124,.061).rotation.z=.243
  star(s,-.18,.729,side*.075,.238,gold)
  box(s,gold,-.185,1.037,0,1.82,.047,.133,.012,'brass')
 }
 box(sleigh,cran,-.141,.436,0,1.913,.138,1.214,.04)
 box(sleigh,red,-1.053,.952,0,.137,.981,1.202,.049)
 present(sleigh,-.57,.523,0,.781,1,.824,green,gold)
 present(sleigh,.199,.523,.162,.624,.669,.571,ivory,red)
 present(sleigh,.261,.535,-.346,.468,.947,.408,cran,gold)
 night.stain(10.55,-5.24,1.64,1.487,.834);block(10.55,-5.24,1.11)
 hit(world,[10.55,.868,-5.24],[1.341,1.05,1.233],'圣诞雪橇',()=>{burst(V(10.55,1.643,-5.24),0xffd474,60,1.4);say('今天的最后一份礼物，写着你的名字。')})
 bake(p)
}
