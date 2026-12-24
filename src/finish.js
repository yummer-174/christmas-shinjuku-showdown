import {T,V} from './craft.js'
// Render in linear sRGB, then add a depth-based contact shadow, a soft halo and a quiet film grain.
export function finish(renderer){
 const depth=new T.DepthTexture(2,2,T.UnsignedIntType)
 const screen=new T.WebGLRenderTarget(2,2,{depthTexture:depth,samples:4})
 const a=new T.WebGLRenderTarget(2,2,{depthBuffer:false}), b=a.clone()
 const camera2=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2));quad.frustumCulled=false
 const vertexShader='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}'
 const material=(frag,uniforms)=>new T.ShaderMaterial({vertexShader,fragmentShader:'varying vec2 u;'+frag,uniforms,depthTest:false,depthWrite:false})
 const px={value:new T.Vector2()},vp={value:new T.Vector2()}
 const bright=material(`
 uniform vec2 px;uniform sampler2D src;
 void main(){
  vec3 col=vec3(0.);
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   vec3 c=texture2D(src,u+vec2(float(i),float(j))*px*1.23).rgb;
   col+=c*smoothstep(.44,.91,max(c.r,max(c.g,c.b)))/9.;
  }
  gl_FragColor=vec4(col,1.);
 }`,{src:{value:screen.texture},px})
 const blur=material(`
 uniform vec2 dir;uniform sampler2D src;
 void main(){
  vec3 outCol=texture2D(src,u).rgb*.176;
  for(int i=1;i<6;i++){
    vec2 stepUV=float(i)*dir;
    outCol+=(texture2D(src,u+stepUV).rgb+texture2D(src,u-stepUV).rgb)*(.176*exp(-float(i*i)*.094));
  }
  gl_FragColor=vec4(outCol,1.);
 }`,{src:{value:null},dir:{value:new T.Vector2()}})
 const final=material(`
 uniform vec2 px,vp;
 uniform sampler2D src,depth,bloom;
 uniform float dimmer;
 float dist(vec2 uv){return 7.2/(160.-texture2D(depth,uv).x*159.955);}
 vec3 pos(vec2 uv){return vec3((uv*2.-1.)*vp,-1.)*dist(uv);}
 void main(){
  vec3 col=texture2D(src,u).rgb;
  vec3 origin=pos(u);
  float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float ao=0.;
  if(origin.z> -34.){
   vec3 n=normalize(cross(dFdx(origin),dFdy(origin)));
   float angle=6.283185*noise;
   vec2 d=vec2(cos(angle),sin(angle));
   for(int i=0;i<16;i++){
    float f=(float(i)+.55)/16.;
    vec2 o=d*max(vec2(2.)*px,vec2(.158*f*f+.012)/(-origin.z*vp));
    vec3 diff=pos(u+o)-origin;
    float l=max(length(diff),.0003);
    ao+=max(0.,dot(n,diff)/l-.09-.0015/l)*(1.-smoothstep(.04,.46,l));
    d=mat2(-.737,-.676,.676,-.737)*d;
   }
   ao*=1.-smoothstep(15.,34.,-origin.z);
  }
  float edge=dot(u-.5,u-.5);
  col*=1.-min(.64,ao*.108)*(1.-smoothstep(.47,.9,col.r));
  col+=texture2D(bloom,u).rgb*vec3(.49,.38,.23)*dimmer;
  col*=max(.42,1.045-1.27*edge);
  col=pow(max(col,vec3(.0)),vec3(1.035,1.029,1.01));
  col+=vec3(.001,.002,.006);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
  gl_FragColor.rgb+=(noise-.5)*.012;
 }`,{px,vp,src:{value:screen.texture},depth:{value:depth},bloom:{value:a.texture},dimmer:{value:1}})
 function pass(m,tar){quad.material=m;renderer.setRenderTarget(tar);renderer.render(quad,camera2)}
 function draw(world,cam,dim){
  const w=renderer.domElement.width,h=renderer.domElement.height
  if(w!==screen.width||h!==screen.height){
   screen.setSize(w,h)
   a.setSize(Math.ceil(w/4),Math.ceil(h/4));b.setSize(a.width,a.height)
   px.value.set(1/w,1/h)
  }
  const t=Math.tan(cam.fov*Math.PI/360)
  vp.value.set(t*cam.aspect,t)
  final.uniforms.dimmer.value=dim?.58:1
  renderer.setRenderTarget(screen);renderer.render(world,cam)
  pass(bright,a)
  blur.uniforms.src.value=a.texture;blur.uniforms.dir.value.set(1.58/a.width,0);pass(blur,b)
  blur.uniforms.src.value=b.texture;blur.uniforms.dir.value.set(0,1.58/a.height);pass(blur,a)
  pass(final,null)
 }
 return draw
}
