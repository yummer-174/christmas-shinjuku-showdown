import {T,V,group,sculta,reflections} from './craft.js'
import {finish} from './finish.js'
import {night} from './night.js'
import {toys,train} from './toys.js'
import {village} from './village.js'
import {centerpiece} from './fir.js'
import {outings} from './outings.js'
import {ui,fireworks,$} from './interface.js'
import {theatre} from './stage.js'
async function init(){
 const renderer=new T.WebGLRenderer({canvas:$('scene'),antialias:true,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true
 const world=new T.Scene(),camera=new T.PerspectiveCamera(39,innerWidth/innerHeight,.045,160)
 function resize(){
  camera.aspect=innerWidth/innerHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.85,Math.sqrt(2450000/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false)
 }
 resize();window.addEventListener('resize',resize)
 const ctx={renderer,camera,world,night:night(renderer,world),act:[]}
 reflections(world);await sculta()
 const control=ui(ctx)
 fireworks(ctx);theatre(ctx,control)
 centerpiece(ctx);village(ctx);toys(ctx);train(ctx);outings(ctx)
 ctx.night.finish()
 const draw=finish(renderer)
 ctx.snapshot=()=>draw(world,camera,ctx.dim)
 let last=0,t=0
 renderer.setAnimationLoop(now=>{
  const dt=last?Math.min(.064,(now-last)*.001):.016;last=now
  if(!$('film').hidden||document.hidden)return
  t+=dt;control.tick(t,dt)
  ctx.night.tick(t,camera,ctx.dim)
  ctx.act.forEach(f=>f(t,dt))
  ctx.snapshot()
  if(!$('load').hidden&&$('load').style.opacity!=='0'){
   $('load').style.opacity=0;setTimeout(()=>$('load').hidden=true,470)
  }
 })
}
init().catch(e=>{console.error(e);$('load').textContent='无法启动 3D 场景，请在开启硬件加速的新版 Chrome 或 Edge 中打开。'})
