import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import post from '../models/post.glb'
import lamp from '../models/lamp.glb'
import train from '../models/train.glb'

export {T}
export const pi=Math.PI,tau=pi*2, {sin,cos,pow}=Math,V=(...p)=>new T.Vector3(...p), cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
let seed=499
export const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export const pick=list=>list[Math.floor(rnd()*list.length)]
export const red=0xd42738,cran=0x9f1129, gold=0xffc061,white=0xedf6ff, ivory=0xffedc9, ink=0x191b30,green=0x166552,wood=0x67342c
export function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
export const group=(p,...a)=>put(p,new T.Group(),...a)
const proto={
 clay:new T.MeshStandardMaterial({roughness:.84,envMapIntensity:.16}),
 satin:new T.MeshStandardMaterial({roughness:.42,metalness:.15,envMapIntensity:.36}),
 brass:new T.MeshStandardMaterial({roughness:.29,metalness:.58,envMapIntensity:.73}),
 glow:new T.MeshBasicMaterial(),
 matte:new T.MeshLambertMaterial({side:T.DoubleSide}),
 snow:new T.MeshStandardMaterial({roughness:.91,envMapIntensity:.095}),
 far:new T.MeshLambertMaterial(),
}
const colors=new Map(),cache=new Map()
function shape(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
export function reflections(world){proto.brass.envMap=world.environment;proto.satin.envMap=world.environment}
export function mat(c,k='clay'){
 const key=k+'/'+c
 if(!colors.has(key)){
  const m=proto[k].clone()
  m.color.set(c);m.userData.kind=k;colors.set(key,m)
 }
 return colors.get(key)
}
export function mesh(p,g,c,x=0,y=0,z=0,k){
 const m=put(p,new T.Mesh(g,c?.isMaterial?c:mat(c,k)),x,y,z)
 m.castShadow=m.receiveShadow=!['glow','far'].includes(m.material.userData.kind)
 return m
}
export function ball(p,c,x,y,z,w,h=w,d=w,k='clay',n=16){
 const o=mesh(p,shape('s'+n,()=>new T.SphereGeometry(1,n,Math.round(.68*n))),c,x,y,z,k)
 o.scale.set(w,h,d);return o
}
export function box(p,c,x,y,z,w,h,d,b=0,k='clay'){
 const g=b?shape([w,h,d,b].join(','),()=>new RoundedBoxGeometry(w,h,d,1,b)):shape('box',()=>new T.BoxGeometry())
 const o=mesh(p,g,c,x,y,z,k)
 if(!b)o.scale.set(w,h,d)
 return o
}
export function cyl(p,c,x,y,z,rt,rb,h,k='clay',n=20){
 const o=mesh(p,shape('c'+n+'_'+rt/rb,()=>new T.CylinderGeometry(rt/rb,1,1,n)),c,x,y,z,k)
 o.scale.set(rb,h,rb);return o
}
export function tor(p,c,x,y,z,r,b,k='clay',n=32,vertical=false){
 const o=mesh(p,shape('t'+n+'_'+b/r,()=>new T.TorusGeometry(1,b/r,8,n)),c,x,y,z,k)
 o.scale.setScalar(r); if(!vertical)o.rotation.x=pi/2;return o
}
export function rod(p,c,a,b,r,k='clay',top=r,n=10){
 const v=V(...b).sub(V(...a)),o=cyl(p,c,...V(...a).addScaledVector(v,.5).toArray(),top,r,v.length(),k,n)
 o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
}
export function tube(p,c,pts,r,k='clay',n=20,closed=false){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a)),closed),n,r,7,closed),c,0,0,0,k)
}
export function star(p,x,y,z,r,c=gold,k='brass'){
 const geo=shape('star',()=>{
  const v=[],pt=i=>[sin(i*pi/5)*(i%2?.47:1),cos(i*pi/5)*(i%2?.47:1),0]
  for(let i=0;i<10;i++)v.push(...pt(i+1),...pt(i),0,0,.31,...pt(i),...pt(i+1),0,0,-.31)
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals()
  return g
 })
 const o=mesh(p,geo,c,x,y,z,k);o.scale.setScalar(r);return o
}
export function bow(p,x,y,z,s,c=red){
 const g=group(p,x,y,z);g.scale.setScalar(s)
 for(const i of [-1,1]){
  ball(g,c,.38*i,.07,0,.39,.244,.147,'satin',12).rotation.z=i*.24
  ball(g,c,.32*i,-.34,-.025,.16,.46,.075,'satin',10).rotation.z=i*.43
  ball(g,c===red?cran:0xd6943d,.39*i,.063,.131,.26,.055,.013,'clay',10).rotation.z=i*.24
 }
 box(g,c,0,0,.08,.32,.37,.34,.09,'satin')
 return g
}
// Collapse static parts in local coordinates while keeping animated joint hierarchies separate.
export function bake(root){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(), batches={},original=[]
 root.traverse(o=>{
  const k=o.material?.userData.kind
  if(!o.isMesh||!k||o.isInstancedMesh)return
  const bucket=batches[k]??=(new Map())
  if(!bucket.has(o.geometry))bucket.set(o.geometry,[])
  bucket.get(o.geometry).push({m:inv.clone().multiply(o.matrixWorld),c:o.material.color})
  original.push(o)
 })
 for(const o of original)o.removeFromParent()
 for(const [kind,byGeo] of Object.entries(batches)){
  const chunks=[]
  function add(o){o.castShadow=o.receiveShadow=!['far','glow'].includes(kind);root.add(o)}
  for(const [geo,parts] of byGeo){
   if(parts.length>=10){
    const m=new T.InstancedMesh(geo,proto[kind],parts.length)
    parts.forEach(({m:mx,c},i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,c)})
    add(m)
   }else for(const {m,c} of parts){
    const g=geo.clone().applyMatrix4(m)
    for(const id of Object.keys(g.attributes))if(!['normal','position'].includes(id))g.deleteAttribute(id)
    const n=g.attributes.position.count,f=new Float32Array(n*3)
    for(let i=0;i<n;i++)c.toArray(f,i*3)
    g.setAttribute('color',new T.BufferAttribute(f,3))
    if(!g.index)g.setIndex(Array.from({length:n},(_,i)=>i))
    chunks.push(g)
   }
  }
  if(chunks.length){
   const m=proto[kind].clone();m.vertexColors=true
   add(new T.Mesh(mergeGeometries(chunks),m))
  }
 }
 function clean(p){for(const c of [...p.children])if(c.isGroup){clean(c);if(!c.children.length)c.removeFromParent()}}
 clean(root)
 return root
}
const models={}
export async function sculta(){
 const loader=new GLTFLoader()
 for(const [key,data] of Object.entries({post,lamp,train})){
  const root=(await loader.parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')).scene
  root.traverse(o=>{
   if(!o.isMesh)return
   const [c,k]=({red:[red,'satin'],teal:[green,'satin'],gold:[gold,'brass'],light:[0xffdf92,'glow'],snow:[white,'snow'],slot:[0x160e1c,'clay']})[o.name.split('_')[0]]||[0x253044,'satin']
   o.material=mat(c,k);o.castShadow=o.receiveShadow=k!=='glow'
  })
  models[key]=root
 }
}
export const model=(p,id,x=0,y=0,z=0)=>put(p,models[id].clone(),x,y,z)
export function canvasTex(w,h,paint){
 const cvs=document.createElement('canvas');cvs.width=w;cvs.height=h
 paint(cvs.getContext('2d'),w,h)
 const t=new T.CanvasTexture(cvs);t.colorSpace=T.SRGBColorSpace;return t
}
