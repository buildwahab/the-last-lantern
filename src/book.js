import {I,move,at,rx,ry,rz,tri,quad,box,flat,front,disk,bead,join,ring,tab,cache,hash,shade,blend,mix,S,clamp,lerp,PI,TAU,H,sin,cos,abs,max,min,sqrt,ivory,ink,wood,red,gold} from './mesh.js'
const trim=0xb78743,navy=0x17304b
export function leaf(x,p){
 const u=abs(x)/8.4
 return .066+(1-S(.06,.31,p))*(.448*(1-Math.exp(-14*u))-.427*u+.113*sin(u*PI)+.88*u*sin(PI*S(0,.206,p)))
}
export function book(p,t){
 flat(I,0,-.685,0,300,300,0x102239,1)
 for(let k of [-1,1]){
  const m=move(I,k*4.28,-.54,0)
  box(m,0,0,0,8.68,.207,10.706,navy)
  box(m,0,.029,0,8.707,.033,10.729,trim)
  // Five gatherings, each made of individually exposed leaves.
  for(let j=0;j<13;j++){
   const w=8.46-j*.004
   box(I,k*w*.5,-.425+.036*j,0,w,.036,10.284-.011*j+hash(j)*.026,j%3?0xebd3a6:0xc6a675)
  }
  const M=48
  for(let i=0;i<M;i++){
   const x0=i*8.4/M*k,x1=(i+1)*8.4/M*k,d0=leaf(x0,p),d1=leaf(x1,p)
   quad([x0,d0,-5.1],[x0,d0,5.1],[x1,d1,5.1],[x1,d1,-5.1],0xfff3d9,2)
   for(let j=0;j<4;j++)for(let v of [-1,1]){
    const h0=(d0-.025)*(1-j*.25)+.026,h1=(d1-.025)*(1-j*.25)+.026
    let z=v*(5.1+.009*j)
    quad([x0,h0,z],[x0,h0-(d0-.025)*.25,z],[x1,h1-(d1-.025)*.25,z],[x1,h1,z],j%2?0xe8d0a1:0xd4b480)
   }
  }
 }
 box(I,0,-.31,0,.25,.55,10.61,navy)
 const a=move(I,-6.945,-.149,5.2)
 quad(at(a,-.225,0,-.19),at(a,.225,0,-.19),at(a,.214,-.052,.13),at(a,-.237,-.052,.13),0xab281d)
 for(let i of [-1,1]){
  quad(at(a,0,-.052,.13),at(a,i*.225-.012,-.052,.13),at(a,i*.225-.12,-.394,1.014),at(a,-.12,-.326,.759),i===1?0xb62715:0xd53d20)
 }
 // Loose flecks of hand-stamped brass, on the cloth surrounding the covers.
 for(let i=0;i<680;i++){
  const x=hash(i*.84)*31-15.5,z=hash(i*7.51)*19-9.5
  if(abs(x)<8.7&&abs(z)<5.45)continue
  let f=ry(move(I,x,-.675,z),hash(13*i)*PI)
  let r=.011+hash(i+3)**5*.054
  tri(at(f,-r,0,0),at(f,r,0,-r*.71),at(f,r*.44,0,r),i%2?0xb48341:0x9f783a,11)
 }
}
