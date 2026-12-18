import {clamp,lerp,cos,sin,S,min,max,abs} from './mesh.js'
const homes=[[-3.52,-.33,.94,.7],[2.65,.32,.811,.585],[5.08,.68,.829,.66],[-4.46,1,.77,.56],[-5.36,.62,.61,.54],[-3.38,2.56,.87,.63],[4.63,2.39,.81,.551],[-5.95,1.92,.57,.453],[3.52,-.35,1.07,1.08],[-5.36,-.123,.46,.46],[-4.86,2.55,.35,.35],[-2.07,-.506,.217,.217],[1.65,-.64,.306,.306],[1.27,.32,.223,.22],[-2.45,2.58,.3,.3],[-3.91,1.54,.22,.22],[3.99,2.225,.29,.28]]
const onBridge=(x,z)=>x>-.56&&x<2.28&&abs(z-1.784)<.243
export function walkable(x,z){
 if(z< -1.07||z>3.116||abs(x)>5.86)return false
 if(onBridge(x,z))return true
 let center=.02+.87*sin(z*.904-.34),width=.781+.17*cos(z*1.2)+.087*sin(3.4*z)+.17*S(1,5,z)
 if(abs(x-center)<width+.084)return false
 if(x>-.485&&x<2.21&&abs(z-1.784)<.413)return false
 return !homes.some(([x0,z0,w,d])=>abs(x-x0)<w&&abs(z-z0)<d)
}
export class Walker{
 constructor(canvas,pad,active){
  this.keys=new Set()
  this.vector=[0,0]
  this.reset()
  let drag=null
  canvas.addEventListener('pointerdown',e=>{
   if(!active())return
   canvas.setPointerCapture(e.pointerId)
   drag=[e.clientX,e.clientY,this.angle,this.pitch]
  })
  canvas.addEventListener('pointermove',e=>{
   if(!drag||!active())return
   this.angle=drag[2]-(e.clientX-drag[0])*.0054
   this.pitch=min(.77,max(-.89,drag[3]+(e.clientY-drag[1])*.0045))
  })
  canvas.onlostpointercapture=()=>drag=null
  const move=e=>{
   let r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width*.5)/32,y=(e.clientY-r.top-r.height*.5)/32
   let f=max(1,Math.hypot(x,y))
   this.vector=[x/f,-y/f]
   pad.firstElementChild.style.transform='translate('+x/f*28+'px,'+y/f*28+'px)'
  }
  pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);move(e)}
  pad.onpointermove=e=>{if(pad.hasPointerCapture(e.pointerId))move(e)}
  pad.onlostpointercapture=()=>{this.vector=[0,0];pad.firstElementChild.style.transform=''}
  window.addEventListener('keyup',e=>this.keys.delete(e.code))
  window.addEventListener('keydown',e=>{
   if(active()&&/^(Key[WASD]|Arrow(Up|Down|Right|Left))$/.test(e.code)){e.preventDefault();this.keys.add(e.code)}
  })
  window.addEventListener('blur',()=>this.keys.clear())
 }
 reset(){
  this.angle=-1.54;this.pitch=-.023;this.x=-1.072;this.z=1.804;this.alt=1.04;this.bob=0;this.keys.clear()
 }
 update(dt){
  const down=code=>Number(this.keys.has(code))
  this.angle+=(down('ArrowLeft')-down('ArrowRight'))*dt*1.73
  const s=this.angle,side=down('KeyD')-down('KeyA')+this.vector[0]
  const fwd=down('KeyW')-down('KeyS')+down('ArrowUp')-down('ArrowDown')+this.vector[1]
  const dist=dt*1.36/max(1,Math.hypot(side,fwd))
  let dx=(cos(s)*side-sin(s)*fwd)*dist,dz=(-sin(s)*side-cos(s)*fwd)*dist
  if(walkable(this.x+dx,this.z))this.x+=dx
  if(walkable(this.x,this.z+dz))this.z+=dz
  let y=1.019
  if(onBridge(this.x,this.z))y+=.476*max(0,1-((this.x-.86)/1.387)**2)
  this.bob+=Math.hypot(dx,dz)*6.2
  this.alt=lerp(this.alt,y+.018*sin(this.bob),1-Math.exp(-18*dt))
 }
 pose(){
  const d=1,a=this.angle,b=this.pitch
  return [this.x-d*sin(a)*cos(b),this.alt-d*sin(b),this.z-d*cos(a)*cos(b),a,b,d,66]
 }
}
