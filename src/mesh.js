// A frame is an origin and three column vectors, with rotations made about
// the *current* joint. Faces share exact hinge positions, even mid-fold.
export const {sin,cos,PI,sqrt,abs,min,max,pow,atan2}=Math, TAU=2*PI,H=PI/2
export const clamp=x=>max(0,min(1,x)), lerp=(a,b,t)=>a+(b-a)*t
export function S(a,b,x){x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
export const mix=(a,b,t)=>a.map((v,k)=>lerp(v,b[k],t))
export function hash(n){let q=sin(127.1*n+16)*43758.5453123;return q-Math.floor(q)}
export function shade(c,n){return ((min(255,(c>>16)*n)|0)<<16)+((min(255,(c>>8&255)*n)|0)<<8)+(min(255,(c&255)*n)|0)}
export function blend(c,b,f){return ((lerp(c>>16,b>>16,f)|0)<<16)+((lerp(c>>8&255,b>>8&255,f)|0)<<8)+(lerp(c&255,b&255,f)|0)}
export const I=[0,0,0,1,0,0,0,1,0,0,0,1]
export const at=(m,x,y,z)=>[m[0]+x*m[3]+y*m[6]+z*m[9],m[1]+x*m[4]+y*m[7]+z*m[10],m[2]+x*m[5]+y*m[8]+z*m[11]]
export function move(m,x,y,z){return [...at(m,x,y,z),...m.slice(3)]}
function turn(m,a,i,j){
 const c=cos(a),s=sin(a),b=m.slice()
 for(let k=0;k<3;k++){b[i+k]=c*m[i+k]+s*m[j+k];b[j+k]=c*m[j+k]-s*m[i+k]}
 return b
}
export const rx=(m,a)=>turn(m,a,6,9),ry=(m,a)=>turn(m,a,9,3),rz=(m,a)=>turn(m,a,3,6)
export const data=new Float32Array(4*780000),packed=new Uint32Array(data.buffer)
export let count=0
export function reset(){count=0}
function vertex(a,c,k){
 const j=count++*4
 data[j]=a[0];data[j+1]=a[1];data[j+2]=a[2]
 if(k===14){
  packed[j+3]=(14<<24)|(Math.round(a[4]*4095)<<12)|Math.round(a[3]*4095)
  return
 }
 packed[j+3]=(k<<24)+(c>>16)+(c&65280)+((c&255)<<16)
}
export function tri(a,b,c,col,k=0){vertex(a,col,k);vertex(b,col,k);vertex(c,col,k)}
export function quad(a,b,c,d,col,k=0){tri(a,b,c,col,k);tri(a,c,d,col,k)}
export function flat(m,x,y,z,w,d,c,k=0){
 quad(at(m,x-w/2,y,z-d/2),at(m,x+w/2,y,z-d/2),at(m,x+w/2,y,z+d/2),at(m,x-w/2,y,z+d/2),c,k)
}
export function front(m,x,y,z,w,h,c,k=0){
 quad(at(m,x-w/2,y-h/2,z),at(m,x+w/2,y-h/2,z),at(m,x+w/2,y+h/2,z),at(m,x-w/2,y+h/2,z),c,k)
}
export function box(m,x,y,z,w,h,d,c,k=0){
 let l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2,f=z+d/2,o=z-d/2
 let A=at(m,l,b,f),B=at(m,r,b,f),C=at(m,r,t,f),D=at(m,l,t,f),E=at(m,l,b,o),F=at(m,r,b,o),G=at(m,r,t,o),J=at(m,l,t,o)
 quad(A,B,C,D,c,k);quad(B,F,G,C,c,k);quad(F,E,J,G,c,k);quad(E,A,D,J,c,k);quad(D,C,G,J,c,k);quad(A,B,F,E,c,k)
}
export function disk(m,r,c,n=24,k=0){
 let a=at(m,r,0,0)
 for(let i=1;i<=n;i++){let b=at(m,r*cos(i*TAU/n),r*sin(i*TAU/n),0);tri(m,a,b,c,k);a=b}
}
// Rings of mountain and valley creases. Each strip has its own articulated radius.
export function ring(m,n,r,y,pleat=0,off=0,z=1){
 return Array.from({length:n},(_,i)=>{
 const a=i*TAU/n+off,d=r*(i%2?1-pleat:1)
 return at(m,d*cos(a),y,d*sin(a)*z)
 })
}
export function join(a,b,c,k=0){
 for(let i=0;i<a.length;i++){let j=(i+1)%a.length;quad(a[i],a[j],b[j],b[i],i%2?c:shade(c,.974),k)}
}
export function bead(m,r,h,c,n=7){
 const a=ring(m,n,r,h*.1),b=ring(m,n,r*.68,h*.73,.06,.13)
 join(ring(m,n,r*.57,-h*.58),a,shade(c,.93));join(a,b,c)
 let p=at(m,0,h,0)
 for(let i=0;i<n;i++)tri(b[i],b[(i+1)%n],p,c)
}
export const ivory=0xfff7e3, ink=0x293739,wood=0x733e2a,red=0xd64329,gold=0xf6b050
// Closing a pop-up card first rotates each moving part on its own fold,
// then packs the remaining vertical tabs along a shared bias crease.
// dy is the tab length: its horizontal and vertical projections are
// always dy*cos(theta) and dy*sin(theta).
export function tab(y,amount,build,dir=1){
 const start=count
 build()
 if(amount>=.38)return
 const q=S(0,.38,amount),a=q*H,b=sin(a),f=dir*cos(a)
 for(let i=start*4;i<count*4;i+=4){
  const h=data[i+1]-y
  data[i+1]=y+h*b-.018*(1-q)
  data[i+2]+=h*f
 }
}
// Reuse the cut layers with no internal motion while a chapter is at rest.
const pieces=[]
export function cache(id,key,build){
 const cached=pieces[id]
 if(cached?.key===key){
  data.set(cached.buffer,count*4)
  count+=cached.buffer.length/4
 }else{
  const start=count
  build()
  if(cached?.next===key)pieces[id]={key,buffer:data.slice(start*4,count*4)}
  else pieces[id]={next:key}
 }
}
