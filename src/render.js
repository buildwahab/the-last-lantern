import * as T from 'three'
import {data,count} from './mesh.js'
import {vert,frag,postVert,post} from './shaders.js'
import {world,sun,settled} from './world.js'
import {view,camera,night,unfold,lampAt} from './direction.js'
export async function init(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'})
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 const slow=!(import.meta.env.DEV&&location.search.includes('fullquality')) && ext && /SwiftShader|llvmpipe/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
 const [grain,leaves,stamp,painting,ending]=await Promise.all(['washi','shade','title','frontispiece','end'].map(s=>new T.TextureLoader().loadAsync('/'+s+'.png')))
 leaves.wrapS=leaves.wrapT=T.MirroredRepeatWrapping;grain.wrapS=grain.wrapT=T.RepeatWrapping;stamp.anisotropy=4;painting.anisotropy=4
 renderer.setClearColor(0x112b4a)
 const geometry=new T.BufferGeometry(),scene=new T.Scene()
 const buffer=new T.InterleavedBuffer(data,4).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0))
 const bytes=new T.InterleavedBuffer(new Uint8Array(data.buffer),16).setUsage(T.DynamicDrawUsage)
 geometry.setAttribute('pigment',new T.InterleavedBufferAttribute(bytes,4,12,true))
 const N=slow?1024:2048
 const shadow=new T.WebGLRenderTarget(N,N,{depthTexture:new T.DepthTexture(N,N)})
 const rt=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),samples:slow?0:4})
 const lightVP=new T.Matrix4().multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
 const uniforms={}
 for(const [key,value] of Object.entries({grain,leaves,stamp,painting,ending,night:0,dist:0,lamp:new T.Vector3(),glow:new T.Vector3(),story:0,lightVP,shadowTex:shadow.depthTexture,time:0,progress:0,shadeScale:1,near:1,far:100,size:new T.Vector2(),focus:0,aperture:0,screenTex:rt.texture,depthTex:rt.depthTexture}))uniforms[key]={value}
 const material=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,defines:{SHADOW_STEPS:slow?6:15},side:T.DoubleSide})
 const quick=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,defines:{MOVING:1},side:T.DoubleSide})
 const depth=new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:'void main(){ gl_FragColor=vec4(1.); }',colorWrite:false,side:T.DoubleSide})
 const dome=new T.SphereGeometry(69,36,20)
 let hue=new Float32Array(dome.attributes.position.count*4)
 for(let i=3;i<hue.length;i+=4)hue[i]=1/255
 dome.setAttribute('pigment',new T.BufferAttribute(hue,4))
 const sky=new T.Mesh(dome,material)
 sky.renderOrder=5
 scene.add(sky)
 let stable=0
 const paper=new T.Mesh(geometry,material)
 paper.frustumCulled=false;scene.add(paper)
 const pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,vertexShader:postVert,fragmentShader:post,defines:{AO_STEPS:slow?7:16},depthTest:false,depthWrite:false}))
 pass.frustumCulled=false
 const ortho=new T.OrthographicCamera()
 // Track frames spent drawing. Any pauses, seeks or resizing start at
 // full quality, and individual missed frames never force a scale change.
 let cap=2880000,lastDraw=0,streak=0
 let pending
 function ready(){
  if(!pending)return true
  if(gl.clientWaitSync(pending,0,0)===gl.TIMEOUT_EXPIRED)return false
  gl.deleteSync(pending)
  pending=null
  return true
 }
 
 function draw(t,clock,override=null,still=false,light=null){
  let p=unfold(t)
  const now=performance.now()
  if(!slow&&!still&&lastDraw>0){
   const d=now-lastDraw
   if(d>25&&d<230)streak=Math.min(0,streak)-1
   else if(d<19)streak=Math.max(0,streak)+1
   else streak=0
   if(streak< -11||streak>105){
    cap=T.MathUtils.clamp(Math.round(cap*(streak<0?.74:1.19)),798000,3200000)
    streak=0
   }
  }
  lastDraw=still?0:now
  const pixel=Math.min(devicePixelRatio,2,Math.sqrt((slow?(still?1860000:326000):(still?3200000:cap))/(innerWidth*innerHeight)))
  const w=Math.round(innerWidth*pixel),h=Math.round(innerHeight*pixel)
  if(canvas.width!==w||canvas.height!==h){renderer.setSize(w,h,false);rt.setSize(w,h);uniforms.size.value.set(w,h)}
  const moving=slow&&!still
  paper.material=moving?quick:material
  world(p,t,clock,light!==null,true)
  const dist=view(w/h,t,override)
  const lamp=uniforms.lamp.value.set(...lampAt(t))
  const spot=lamp.clone().project(camera)
  uniforms.glow.value.set(spot.x*.5+.5,spot.y*.5+.5,spot.z<1?.146*camera.projectionMatrix.elements[5]/camera.position.distanceTo(lamp):0)
  uniforms.dist.value=dist;uniforms.night.value=light===null?night(t):1-light;uniforms.story.value=light===null?t:49+light*11
  uniforms.time.value=clock
  uniforms.aperture.value=slow?0:(p>.32?Math.min(3.25,8.55/dist):0)*h/1080
  geometry.setDrawRange(0,count)
  const skip=stable===settled?stable:0
  stable=settled
  buffer.addUpdateRange(skip*4,(count-skip)*4);buffer.needsUpdate=true
  bytes.addUpdateRange(skip*16,(count-skip)*16);bytes.needsUpdate=true
  uniforms.progress.value=p;uniforms.focus.value=dist

  uniforms.near.value=camera.near;uniforms.far.value=camera.far
  sky.visible=false;scene.overrideMaterial=depth;renderer.setRenderTarget(shadow);renderer.render(scene,sun);scene.overrideMaterial=null
  sky.visible=p>.077;sky.material=paper.material;renderer.setRenderTarget(moving?null:rt);renderer.render(scene,camera)
  if(!moving){
   renderer.setRenderTarget(null);renderer.render(pass,ortho)
  }
  if(slow){
   if(pending)gl.deleteSync(pending)
   pending=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  }
  return count/3
 }
 return {draw,slow,ready}
}
