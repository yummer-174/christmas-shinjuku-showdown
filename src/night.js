import {T,V,cl,put,group,mesh,pi,tau,sin,cos,rnd,canvasTex} from './craft.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'

export function night(renderer,world){
 const env=new RoomEnvironment(),pm=new T.PMREMGenerator(renderer)
 world.environmentIntensity=.105;world.environment=pm.fromScene(env,.027).texture;pm.dispose();env.dispose()
 world.fog=new T.FogExp2(0x344e77,.024)
 const hemi=put(world,new T.HemisphereLight(0xaac9ff,0x8e86a6,1.02))
 const key=put(world,new T.DirectionalLight(0x9bbfff,1.07),-6,13,-7)
 key.castShadow=true
 Object.assign(key.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:.5,far:44})
 key.shadow.mapSize.set(2048,2048); key.shadow.normalBias=.027;key.shadow.bias=-.00022
 const main=put(world,new T.PointLight(0xffbf82,9.3,9,1.75),-.3,3.65,3.88)
 const fill=put(world,new T.PointLight(0xff9953,6,7,1.7),1.3,2.25,-3.6)
 put(world,new T.PointLight(0xffba61,4,5.8,1.6),-4.55,2.91,2.27)
 const clock={value:0},warm={value:1}
 const sky=mesh(world,new T.SphereGeometry(99,48,32),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{clock},vertexShader:`varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform float clock;
 void main(){
  vec3 p=normalize(dir);
  float h=max(0.,p.y);
  vec3 c=mix(vec3(.214,.309,.502),vec3(.033,.095,.226),smoothstep(.0,.219,h));
  c=mix(c,vec3(.015,.039,.135),smoothstep(.16,.52,h));
  float u=2.*p.x+3.*p.z;
  float aurora=h-.291-.05*sin(3.2*u+clock*.06)-.055*sin(u*4.2);
  c+=vec3(.012,.084,.088)*exp(-abs(aurora)*10.)*(.64+.23*sin(u*8.+clock*.16)+.13*sin(u*27.+clock*.12));
  vec3 moon=normalize(vec3(.302,.144,-1.));
  float d=length(p-moon);
  c+=vec3(.20,.19,.115)*exp(-d*15.)+vec3(.14,.147,.09)*exp(-d*45.);
  float j=length(p-moon-vec3(-.013,.01,-.003));
  c=mix(c,vec3(1.,.913,.724),(1.-smoothstep(.026,.027,d))*smoothstep(.026,.027,j));
  gl_FragColor=vec4(pow(c,vec3(1.94))+vec3(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54)-.5)/255.,1.);
 }`}))
 sky.castShadow=sky.receiveShadow=false;sky.renderOrder=-20
 const starDots=[]
 for(let i=0;i<2900;i++){
  const a=rnd()*tau,h=.04+rnd()*.96,r=Math.sqrt(1-h*h)
  starDots.push([r*sin(a)*85,h*85,r*cos(a)*85,(.096+.30*pow3(rnd())),rnd()*6])
 }
 function pow3(u){return u*u*u}
 const stars=particles(starDots,`
  gl_PointSize=clamp(info.x*height/-mv.z,1.,6.);
  alpha=(.71+.28*sin(2.*clock+info.y)) * smoothstep(6.,19.,position.y);`,`
  gl_FragColor=vec4(.93,.94,1.,(1.-smoothstep(.1,.5,r))*alpha);`)
 sky.add(stars)
 const snowData=[]
 for(let i=0;i<17400;i++)snowData.push([rnd()*40-20,rnd()*16,rnd()*40-20,.022+.049*rnd()**2,6*rnd()])
 const snow=particles(snowData,`
  vec3 pos=position;
  pos.y=mod(pos.y-clock*(.32+6.8*info.x+.044*info.y),16.);
  pos.x=mod(position.x+clock*.202+20.,40.)-20.+.46*sin(clock*.68+info.y+position.x);
  pos.z+=.42*sin(clock*.81+position.y);
  mv=modelViewMatrix*vec4(pos,1.);
  gl_PointSize=clamp(info.x*height/-mv.z,1.15,16.);
  alpha=.88*smoothstep(.6,3.6,-mv.z)*smoothstep(0.,.36,pos.y)*(1.-smoothstep(14.,32.,-mv.z));`,`
  gl_FragColor=vec4(.88,.933,1.,(1.-smoothstep(.035,.49,r))*alpha);`)
 world.add(snow);snow.geometry.setDrawRange(0,7200)
 function particles(items,vert,frag){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(items.flatMap(v=>v.slice(0,3)),3))
  g.setAttribute('info',new T.Float32BufferAttribute(items.flatMap(v=>v.slice(3,5)),2))
  const m=new T.ShaderMaterial({uniforms:{clock,height:{value:1000}},transparent:true,depthWrite:false,vertexShader:`
   uniform float clock,height;attribute vec2 info;varying float alpha;
   void main(){vec4 mv=modelViewMatrix*vec4(position,1.);
   `+vert+`
   gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying float alpha; void main(){float r=length(gl_PointCoord-.5);`+frag+`}`})
  const p=new T.Points(g,m);p.frustumCulled=false;p.renderOrder=5;return p
 }
 const glows=[],pools=[],shadows=[],chimneys=[]
 function glow(p,x,y,z,size=1,color=0xffa33d,a=.55){
  const v=p.localToWorld(V(x,y,z));glows.push([v.x,v.y,v.z,size,rnd()*7,color,a])
 }
 let glowColors
 function lightField(){
  const p=particles(glows,`
   float s=-mv.z;
   gl_PointSize=clamp(info.x*height/s,1.,1200.);
   mv.xyz*=max(.82,1.-min(.44,info.x*.18)/s);
   alpha=warm*colorGlow.w*(.79+.21*sin(info.y*13.+clock*(1.5+info.y*.28)))*smoothstep(.18,.68,s)*(1.-smoothstep(15.,40.,s));
   tint=colorGlow.rgb; twinkle=pow(max(0.,sin(info.y*18.+clock*1.86)),12.)*step(.43,colorGlow.w);`,`
   float f=max(0.,1.-r*2.);
   vec2 pt=abs(gl_PointCoord-.5);
   float spark=pow(max(0.,1.-min(pt.x+pt.y*14.,pt.y+pt.x*13.)*2.6),2.)*twinkle;
   gl_FragColor=vec4(tint,alpha*(f*f*f*.93+exp(-r*21.)*.61+spark*1.37));`)
  p.geometry.setAttribute('colorGlow',new T.Float32BufferAttribute(glows.flatMap(v=>[...new T.Color(v[5]).toArray().map(c=>Math.sqrt(c)),v[6]]),4))
  glowColors=p.geometry.attributes.colorGlow
  p.material.vertexShader='uniform float warm; attribute vec4 colorGlow; varying float twinkle; varying vec3 tint;'+p.material.vertexShader
  p.material.fragmentShader='varying float twinkle; varying vec3 tint;'+p.material.fragmentShader
  p.material.uniforms.warm=warm;p.material.blending=T.AdditiveBlending;p.renderOrder=2
  world.add(p)
 }
 const stain=(x,z,r,d=r,a=.68,angle=0)=>shadows.push([x,z,r,d,a,angle])
 const pool=(x,z,r,a=.65)=>pools.push([x,z,r,r,a,0])
 function ground(){
  function gradients(c,w,spots,col){
   for(const [x,z,r,d,a,theta] of spots){
    c.save();c.translate(w*(.5+x/64),w*(.5+z/64));c.rotate(theta);c.scale(w*r/64,w*d/64)
    const g=c.createRadialGradient(0,0,0,0,0,1)
    g.addColorStop(0,'rgba('+col+','+a+')');g.addColorStop(.44,'rgba('+col+','+(.62*a)+')');g.addColorStop(1,'rgba('+col+',0)')
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
  }
  const base=canvasTex(2048,2048,(c,w)=>{
   c.fillStyle='#b6c6e4';c.fillRect(0,0,w,w)
   for(let i=0;i<780;i++){
    const x=rnd()*w,y=rnd()*w,r=12+rnd()*165,g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,'rgba('+(rnd()<.5?'243,246,255,.23':'46,79,158,.15')+')');g.addColorStop(1,'rgba(100,130,186,0)')
    c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
   }
   const data=c.getImageData(0,0,w,w)
   for(let i=0;i<data.data.length;i+=4){const delta=9*(rnd()-.5);for(let j=0;j<3;j++)data.data[i+j]+=delta}
   c.putImageData(data,0,0)
   gradients(c,w,shadows,'20,27,60')
  })
  const lm=canvasTex(1024,1024,(c,w)=>{
   c.fillStyle='black';c.fillRect(0,0,w,w);c.globalCompositeOperation='lighter'
   gradients(c,w,pools,'255,160,77');c.globalCompositeOperation='source-over'
   gradients(c,w,shadows,'0,0,0')
  })
  base.anisotropy=4
  const m=new T.MeshLambertMaterial({map:base,emissiveMap:lm,emissive:0xffffff,emissiveIntensity:.63})
  const plane=mesh(world,new T.PlaneGeometry(64,64),m,0,-.014,0);plane.rotation.x=-pi/2;plane.castShadow=false
  const ground=mesh(world,new T.CircleGeometry(80,48),0x859fc9,0,-.19,0,'far');ground.rotation.x=-pi/2

 }
 const smokeMap=canvasTex(64,64,c=>{
  const grad=c.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'white');grad.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=grad;c.fillRect(0,0,64,64)
 })
 function plume(p,x,y,z,size=1){
  for(let i=0;i<7;i++){
   const o=put(p,new T.Sprite(new T.SpriteMaterial({map:smokeMap,transparent:true,depthWrite:false,color:0xb0bed7})))
   chimneys.push({o,x,y,z,phase:i/7,size})
  }
 }
 function tick(t,camera,dim){
  sky.position.copy(camera.position);clock.value=t
  const h=renderer.domElement.height
  snow.material.uniforms.height.value=stars.material.uniforms.height.value=h
  for(const {o,x,y,z,phase,size} of chimneys){
   const f=(phase+t*(size<.8?.57:.19))%1
   o.position.set(x+size*f*(size<.8?-1.1:1.05)+size*.09*sin(t*2+phase*12),y+f*size*2.15,z+f*size*.25)
   o.scale.setScalar(size*(.23+1.17*f));o.material.opacity=(1-f)*.38
  }
  warm.value=dim?.52:1;hemi.intensity=dim?.56:.92;key.intensity=dim?.48:.88
  main.intensity=(dim?4.6:7.7)+.18*sin(t*2.1);fill.intensity=dim?3.2:6
 }
 function finish(){ground();lightField()}
 function switchGlow([a,b],v){for(let i=a;i<b;i++)glowColors.setW(i,v?glows[i][6]:0);glowColors.needsUpdate=true}
 return {glowCount:()=>glows.length,switchGlow,glow,stain,pool,plume,tick,finish,snow}
}
