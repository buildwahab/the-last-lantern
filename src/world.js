import {inlays} from './inlays.js'
import {gardens as vignette,eaves,sill,line,glint,moon,distance,flecks,pineCrown,matsu} from './cutwork.js'
import {count,packed,I,move,at,rx,ry,rz,tri,quad,box,flat,front,disk,bead,join,ring,reset,tab,cache,hash,shade,blend,mix,S,clamp,lerp,PI,TAU,H,sin,cos,abs,max,min,sqrt,ivory,ink,wood,red,gold} from './mesh.js'
import {OrthographicCamera} from 'three'
import {book} from './book.js'
import {trainAt} from './direction.js'
import {characters,weather} from './cast.js'
export const sun=new OrthographicCamera(-11,11,11,-11,1,50)
sun.position.set(-11,22,-8);sun.lookAt(0,0,0);sun.updateMatrixWorld()
function petal(m,r,c){
 let root=at(m,0,.04*r,-.64*r),mid=at(m,0,0,.05*r),top=at(m,0,.2*r,.57*r)
 for(let k of [-1,1]){
  let a=at(m,k*.43*r,.2*r,.06*r),b=at(m,k*.31*r,.29*r,.55*r),d=at(m,k*.13*r,.24*r,.66*r)
  tri(root,mid,a,shade(c,.96));quad(mid,a,b,top,c);tri(b,d,top,c)
 }
}
// Place stationary folds first in the browser buffer. At full height only
// the animated tail is streamed. Tree sway is computed in the vertex pass.
export let settled=0
export function world(p,t,clock=t,walk=false,gpu=false){
 reset();cache(0,p,()=>{book(p,t);inlays(p);moon(p);distance(p);if(p>.135)hills(p,clock)})
 const stream=gpu&&p===1
 settled=0
 if(stream){
  cache(4,p,()=>{
   let first=count
   flora(p,0)
   for(let i=first*4+3;i<count*4;i+=4)packed[i]|=32<<24
   town(p,t)
   vignette(p)
  })
  settled=count
 }
 flecks(p,clock)
 if(p>.135)valley(p,clock,walk?100:t,stream)
 if(p>.584){
   const m=move(I,-2.07,.264,-.506)
   const y=.143*S(.584,.74,p)
   join(ring(m,10,.165,0),ring(m,10,.161,y),0x8598a6)
   join(ring(m,10,.181,y),ring(m,10,.002,y+.015),0xf5f5f5)
 }
 if(p>.752)characters(p,t,clock)
 if(p>.28)weather(p,clock)
}
const sage=0x94aa86,pale=0xd6d8a9,pine=0x27546b,celadon=0x447989,slate=0x486875
const ground=.292
function mountain(x,z,r,h,c,u,seed,fuji=false){
 if(!u)return
 const m=move(I,x,.153,z),n=fuji?76:26
 // Fold a pleated fan around a moving spine. The ridge and the two
 // steeper faces rotate in sequence, bringing the cut snow line with them.
 const a=H*S(0,.89,u),b=H*S(.1,1,u)
 const dr=fuji?.09:.018, tilt=h*(fuji?0:(hash(seed)-.5)*.42)
 function contour(f,pos){
  let ring=[]
  for(let i=0;i<n;i++){
   const k=hash(i+seed*43),v=f(i,k),top=v>.48
   const angle=i*TAU/n+seed+.078*sin(v*PI)*sin(i*31)
   const ridge=1-(i%2?.19:.016)*(.5+u)
   const d=r*ridge*(1-(1-dr)*v)*(fuji?1-.248*sin(v*PI):1)*(1+(k-.5)*(fuji?.22:.43)*(1-v))
   const y=h*(min(.46,v)*sin(a)+max(0,v-.46)*sin(b))
   const shift=min(.46,v)*cos(a)+max(0,v-.46)*cos(b)
   ring.push(at(m,d*cos(angle)+v*tilt,y+(pos===3?h*(k-.5)*.021*u:0),d*sin(angle)*(fuji?.47:.67)+shift*h*.53))
  }return ring
 }
 let A=contour(()=>0),B=contour((i,k)=>.32+.1*k),C=contour((i,k)=>(fuji?.593:.71)+.14*k-(i%2?.087:0)),D=contour(()=>1,3)
 c=blend(ivory,c,S(.01,.55,u))
 const snow=fuji||h>2.31
 for(let i=0;i<n;i++){
  let j=(i+1)%n,col=shade(c,.9+hash(i+22)*.17)
  tri(A[i],A[j],B[i],shade(col,1.09));tri(B[i],B[j],A[j],shade(col,.98))
  quad(B[i],B[j],C[j],C[i],col)
  quad(C[i],C[j],D[j],D[i],snow?ivory:shade(col,1.1))
  if(snow&&i%2===0)tri(mix(C[i],C[j],.56),mix(B[j],C[j],hash(i)*.66+.28),C[j],0xfaf6e9)
  if(snow)for(let k=1;k<=3;k++){
    const v=hash(i*27+k),a=mix(C[i],C[j],k*.228)
    let b=mix(B[i],B[j],k*.211)
    a[2]+=.009;b[2]+=.038
    let d=mix(a,mix(C[i],C[j],1),.13)
    tri(a,d,mix(a,b,v*.87+.081),k%2?0xd5e5f1:0xf9f0db)
    if(v>.49)tri(b,mix(b,B[j],.1),mix(b,A[i],.61),0x92b8ca)
   }
  if(fuji&&i%2)tri(mix(A[j],B[j],.4),B[i],mix(B[i],B[j],.1),0xa3babe)
  tri(D[i],D[j],at(m,tilt,h*(sin(a)*.46+sin(b)*.54)-.07*u,h*.53*(.46*cos(a)+.54*cos(b))),snow?0xe7e3d5:c)
 }
}
function hills(p,t){
 mountain(-1.22,-3.34,3.91,4.08,0x31547a,S(.139,.286,p),3,true)
 const ranges=[[-4.46,-3.5,2.22,2.65,0x91a8a3],[-5.68,-2.4,1.26,1.78,celadon],[4.88,-3.36,2.05,2.86,0x759394],[2.71,-3.4,2.1,2.16,0x97ada2],[-3.5,-2.56,2.2,1.93,0x527973],[5.13,-2.59,1.82,1.47,0x416e68],[1.51,-2.74,1.82,1.5,0x527970],[-5,-1.96,1.87,1.27,0x8ba685],[-1.28,-2.26,1.68,1.2,0x658a80],[.11,-2.36,1.39,1.52,0x8fa79a]]
 ranges.forEach(([x,z,r,h,c],i)=>mountain(x,z,r,h,c,S(.162+i*.011,.287+i*.011,p),i+9))
}
const stream=z=>.02+.87*sin(z*.904-.34)
const width=z=>.781+.17*cos(z*1.2)+.087*sin(3.4*z)+.17*S(1,5,z)
const bank=(z,k)=>stream(z)+width(z)*k
function river(p,t){
 // Hinged strips unroll down the ravine. Each holds its own edge, lip
 // and fine, inset contour line, including where the bend changes sign.
 const start=-2,end=5,N=47,step=(end-start)/N
 for(let i=0;i<N;i++){
  let z=start+step*i,u=S(.233+i*.0035,.32+i*.0035,p)
  if(!u)break
  let v=S(.2365+i*.0035,.3235+i*.0035,p)
  function point(z,k,d,h,u){return [bank(z,k)+k*d,.14+u*h+(Math.round((z-start)/step)%2?.13:0)*sin(PI*u),z]}
  let water=blend(ivory,0x468ca8,S(0,.56,u))
  for(let side of [-1,1]){
   let a=point(z,side,0,.044,u),b=point(z+step,side,0,.044,v)
   const cent=(z,u)=>[stream(z),.139+.044*u,z]
   quad(cent(z,u),a,b,cent(z+step,v),side>0?water:shade(water,1.05),3)
   let last=0
   for(let [d,h,col] of [[0,.105,0xa6a691],[.064,.105,ivory],[.064,.14,0xb9ad8d],[.18,.14,0xe0d7b2],[.18,.152,ivory],[.36,.152,0xf7eccb]]){
    const A=point(z,side,d,h,u),B=point(z+step,side,d,h,v)
    quad(a,b,B,A,col);a=A;b=B;last=d
   }
   let edge=(z)=>side*(6.66-.25*cos(z*3)-.6*S(3.9,5,z))
   const A=[edge(z),.14+.152*u,z],B=[edge(z+step),.14+.152*v,z+step]
   quad(a,b,B,A,blend(ivory,0xe5eff2,u))
   quad(A,B,[B[0],.14,B[2]],[A[0],.14,A[2]],0xd1c3a0)
   if(i===N-1)quad(b,B,[B[0],.14,B[2]],[b[0],.14,b[2]],0xc8b997)
  }
 }
 // Cut slivers of kozo ride the current.
 for(let i=0;i<122;i++){
  let z=-1.75+((hash(i)*6.4+t*(.46+.24*hash(i+40)))%6.4)
  if(p<.324+(z+2)*.023)continue
  const l=.05+.34*hash(i+16),w=.009+.033*hash(i*2),off=hash(i+177)*1.78-.89
  let x=stream(z)+off*width(z),b=stream(z+l)+off*width(z+l)
  quad([x,.194,z],[x+w,.194,z],[b,.194,z+l],[b-w*.27,.194,z+l],i%5?0xd8f0df:0x438f9d)
 }
 // A set of curled flumes are bent out from the face of the mountain.
 let u=S(.26,.39,p)
 if(u){
  const m=rx(move(I,-.78,.191,-1.3),H*(1-u))
  const fall=(v,x)=>{
   const bend=S(.12,.35,v)
   return at(m,x+.062*sin(6*x)*bend,1.32*(1-v)+.04*sin(6*v),-.96+.51*bend+.31*v+.09*cos(15*x))
  }
  for(let i=0;i<12;i++){
   let x=(i-6)*.08,col=[0xc9e7e5,0x88cbd3,0x58a5b8,0xf5fcf1][i%4]
   for(let j=0;j<8;j++){
    let v=j/8
    quad(fall(v,x),fall(v+.125,x),fall(v+.125,x+.08),fall(v,x+.08),col,4)
   }
   let v=(t*1.3+hash(i))%1
   let a=fall(v,x),b=fall(min(1,v+.17),x+.035)
   tri([a[0],a[1],a[2]+.022],[b[0],b[1],b[2]+.045],[b[0]+.03,b[1],b[2]+.045],ivory)
   bead(move(m,x,.07+.026*sin(t*8+i),-.12+.13*hash(i)),.122,.098,ivory,5)
  }
 }
}
function pineTree(m,h,u,t){tab(ground,u,()=>pineCrown(m,h,u,t),-1)}
function blossom(m,h,u,t,seed){tab(ground,u,()=>matsu(m,h,u,t,seed),-1)}
function flora(p,t){
 const trees=[[-5.95,-1,1.8],[-5.49,-1.36,2.23],[-4.99,-1.37,1.31],[-4.19,-1.33,1.65],[-3.46,-1.62,1.46],[-2.36,-1.535,1.77],[-2.61,-1.51,1.71],[.23,-1.48,1.37],[.99,-1.59,1.57],[1.45,-1.5,1.14],[2.48,-1.67,1.73],[4.71,-1.39,1.76],[5.48,-1.38,2.14],[5.98,-1.2,1.42],[6.22,-.51,1.73],[-6.2,.53,1.4],[-5.98,1.35,1.17],[-5.55,1.64,1.34],[5.92,2.08,1.55],[6.13,2.72,1.1],[5.42,2.87,.83],[-5.7,4.51,1.31],[-4.81,4.5,.49],[5.19,4.36,1.27],[4.83,4.66,.8],[-2.45,2.58,.93],[1.27,.32,.86],[-4.56,2.62,.89]]
 trees.forEach(([x,z,h],i)=>{
  const n=.341+.027*z+.087*hash(i)
  let u=S(n,n+.119,p)
  if(u)pineTree(ry(move(I,x,ground,z),z>4?PI+.35*sin(i):i),h,u,t)
 })
 const cherries=[[-4.59,-.88,1.85],[-3.92,-1.1,1.82],[1.65,-.64,1.68],[4.92,-.65,2.12],[-5.49,2.6,1.6],[-3.91,1.54,1.42],[-5.53,.63,1.26],[3.99,2.225,1.46],[5.86,.72,1.69],[2.87,4.49,.855],[-5.06,4.63,.77]]
 cherries.forEach(([x,z,h],i)=>{
  const n=.454+.039*z+.093*hash(52+i)
  const u=S(n,n+.144,p)
  if(u)blossom(move(I,x,ground,z),h,u,t,i+1)
 })
}
function roof(m,w,d,h,c,p,temple){
 // Each eave is a row of hinged paper slats at a different pitch.
 const strips=temple?10:6
 for(let k of [-1,1]){
  let g=ry(m,k>0?0:PI)
  let drop=0,reach=0
  for(let j=0;j<strips;j++){
   let v=j/strips,f=(j+1)/strips
   let run=d/2/strips,rise=h*(1.5-v*1.21)/strips
   let a=(1-p)*(-1.135)
   let down=drop+rise*cos(a)+run*sin(a),out=reach+run*cos(a)-rise*sin(a)
   const point=(x,u,b=0)=>at(g,x*w*(temple?.29+u*.71:.96+.04*u)*.5,-(u===v?drop:down)+b+h*Math.pow(abs(x),3)*(.06+u*.23),u===v?reach:out)
   for(let i=0;i<8;i++){
    let x=i*.25-1,X=x+.25
    let A=point(x,v),B=point(x,f),C=point(X,f),D=point(X,v)
    quad(A,B,C,D,(j<strips-1&&i%7!==0)?(j%2?0xcbdae0:0xe1ebec):c)
    if(j===strips-1)quad(B,C,point(X,f,-.053),point(x,f,-.053),temple?gold:shade(c,.7))
    if(j===strips-1){
      quad(point(x,f,.013),point(X,f,.013),point(X,f,.002),point(x,f,.002),ivory)
      for(let a=0;a<3;a++){
       let k=x+a/12
       disk(move(g,(k+.038)*w*.5,-down+.017+h*abs(k)**3*.29,out+.008),w*.016,0x355062,8)
       disk(move(g,(k+.038)*w*.5,-down+.016+h*abs(k)**3*.29,out+.01),w*.009,gold,7)
      }
    }
    if(i%2===0){
      const a=point(x,v,.009),b=point(x,f,.009)
      quad(a,b,point(x+.021,f,.009),point(x+.021,v,.009),shade(c,1.28))
    }
   }
   for(let s of [-1,1]){
    let A=point(s,v),B=point(s,f)
    if(temple){
     const Q=(u,b=0)=>at(g,s*(u===v?reach:out)*w/d,point(s,u)[1]-g[1]+b,0)
     quad(A,B,Q(f),Q(v),j%2?c:shade(c,1.05))
     if(j===strips-1)quad(B,point(s,f,-.053),Q(f,-.053),Q(f),gold)
    }else quad(A,B,point(s,f,-.05),point(s,v,-.05),0x713822)
   }
   reach=out;drop=down
  }
  eaves(move(g,0,-drop,reach-.043),w,d,h,temple)
  if(!temple)tri(at(g,w*.438,0,0),at(g,w*.438,-drop,reach),at(g,w*.438,-drop,0),0x99614a)
 }
 box(m,0,.027,0,w*(temple?.35:1),.072,.095,temple?gold:shade(c,1.25))
}
function lantern(m,x,y,z){
 let g=move(m,x,y,z)
 let last=ring(g,10,.042,-.085)
 for(let j=0;j<6;j++){
   let r=ring(g,10,.042+.036*sin(PI*(j+1)/6),-.085+(j+1)*.031)
   join(last,r,j%2?0xff922d:0xff6e2c,13);last=r
 }
 front(g,0,-.113,0,.014,.074,red)
 front(g,0,-.09,0,.033,.014,gold)
 box(g,0,.111,0,.067,.044,.065,ink)
 box(g,0,-.066,0,.057,.036,.067,ink)
}
function house(m,w,h,d,u,c,shrine=false){
 let ridge
 tab(m[1],u,()=>{
 const q=S(0,.78,u),a=(1-q)*1.51
 const beam=shrine?red:0x6e3926
 for(let k of [-1,1]){
  const wall=rx(move(m,0,0,d*.5*k),a)
  front(wall,0,h*.5,0,w,h,ivory)
  for(let i=-2;i<=2;i++)box(wall,i*w*.24,h*.5,0,.049,h,.067,beam)
  for(let y of [.07,h*.36,h-.052])box(wall,0,y,0,w+.052,.065,.064,beam)
  for(let i=0;i<4;i++){
   let x=(i-1.5)*w*.24
   front(wall,x,h*.62,k*.009,w*.197,h*.36,shrine?0xf6bf69:i===1?0x373f3a:0xe9b766,i===1?0:6)
   for(let j of [-1,0,1])front(wall,x+j*w*.05,h*.62,k*.014,.013,h*.36,beam)
   front(wall,x,h*.62,k*.016,w*.195,.018,beam)
   if(!shrine&&i===1)front(wall,x,h*.24,k*.045,w*.22,.44*h,0x392e27)
  }
  sill(wall,k,w,h,shrine)
  // Diagonal pop-up side seams move with the lintel
  for(let j=0;j<3;j++){
   let z=d*(j/3-.5),z1=z+d/3
   let X=k*w*.5,Y=h*cos(a),Z=h*sin(a)
   quad(at(m,X,0,z),at(m,X,0,z1),at(m,X,Y,z1+Z),at(m,X,Y,z+Z),j===1?0xaf6741:ivory)
   box(rx(move(m,X,0,z),a),0,.5*h,0,.054,h,.054,beam)
  }
 }
 let e=move(m,0,h*cos(a),h*sin(a))
 if(!shrine){
  box(e,0,-.041,0,w*1.18,.06,d*1.17,wood)
  lantern(e,w*.39,-.16,d*.57)
  if(w>1.4)lantern(e,-w*.38,-.16,d*.57)
 }
 let fold=S(.32,1,u),rise=w*(shrine?.245:.346)
 roof(move(e,0,rise*sin(H*fold),0),w*1.28,d*1.41,rise,c,fold,shrine)
 ridge=move(e,0,(rise+.043)*sin(H*fold),0)
 },1)
 return ridge
}
function town(p,t){
 const homes=[[-3.52,-.33,1.429,.841,.96,-.239],[2.65,.32,1.43,.98,.92,-.18],[5.08,.68,1.49,.85,.97,.32],[-4.46,1,1.29,.74,.91,.19],[-5.36,.62,1.02,.66,.811,-.21],[-3.38,2.56,1.23,.743,.923,-.06],[4.63,2.39,1.14,.68,.82,-.27],[-5.95,1.92,.8,.68,.77,.13]]
 homes.forEach(([x,z,w,h,d,a],i)=>{
   let f=.45+z*.027+hash(i+18)*.07,u=S(f,f+.137,p)
   if(u)house(ry(move(I,x,ground,z),a),w,h,d,u,[0x354953,0x556467,0xa55637,0x465765][i%4])
 })
 let peak=ry(move(I,3.52,ground,-.35),-.19)
 for(let j=0;j<4;j++){
  let u=S(.427+j*.033,.578+j*.037,p)
  if(!u)return
  let w=1.666-j*.202,h=j===0?.836:.446
  box(peak,0,.049,0,w*1.15,.11,w*1.15,j?red:0xbcb097)
  peak=house(move(peak,0,.1,0),w,h,w,u,0x2c434b,true)
 }
 const u=S(.644,.744,p)
 if(u){
  let m=rz(peak,H*(1-u))
  box(m,0,.453,0,.046,1.01,.046,wood)
  for(let j=0;j<7;j++)bead(move(m,0,.115+j*.11,0),.154-.016*j,.072,gold)
  bead(move(m,0,.992,0),.072,.149,gold)
 }
}
function span(m,a,b,size,deep,c){
 const dx=b[0]-a[0],dy=b[1]-a[1]
 const g=rz(move(m,(a[0]+b[0])*.5,(a[1]+b[1])*.5,a[2]),Math.atan2(dy,dx))
 box(g,0,0,0,Math.hypot(dx,dy)+.008,size,deep,c)
}
function bridge(x,z,rise,r,d,q,c){
 tab(ground,q,()=>{
 const m=move(I,x,ground+.022,z),u=S(0,.8,q),v=S(.33,1,q)
 const height=x=>rise*(1-x*x)*sin(H*u)
 for(let j=-8;j<8;j++){
  const a=j/8,b=(j+1)/8
  span(m,[a*r,height(a),0],[b*r,height(b),0],.076,d,j%2?0xc17a42:0xd59056)
  for(let k of [-1,1]){
   let Z=k*(d*.5-.016),h=.305*sin(H*v),shift=-.295*cos(H*v)*k
   let end=Z+shift
   span(m,[a*r,height(a),Z],[b*r,height(b),Z],.128,.068,c)
   span(m,[a*r,height(a)+h,end],[b*r,height(b)+h,end],.054,.054,c)
   span(m,[a*r,height(a)+h*.55,Z+shift*.55],[b*r,height(b)+h*.55,Z+shift*.55],.027,.044,c)
   span(m,[a*r,height(a)+.027,Z],[b*r,height(b)+.027,Z],.013,.079,0xffaa4e)
   span(m,[a*r,height(a)+h+.032,end],[b*r,height(b)+h+.032,end],.016,.061,ivory)
   if(j%2===0||j===7){
    let f=j===7?b:a,post=rx(move(m,f*r,height(f),Z),-k*H*(1-v))
    box(post,0,.176,0,.056,.352,.055,c)
    box(post,0,.296,0,.069,.025,.072,0xffb85b)
    box(post,0,.079,0,.073,.043,.075,0x681f26)
    if(j%4===0||j===7)bead(move(post,0,.377,0),.05,.061,gold)
   }
  }
 }
 },1)
}
function gate(m,q){
 tab(ground,q,()=>{
 let g=rx(m,1.47*(1-q))
 for(let k of [-1,1]){
  let l=rz(move(g,k*.53,0,0),k*.046)
  box(l,0,.78,0,.109,1.56,.109,red)
  box(l,0,.143,0,.139,.283,.133,ink)
  box(l,0,.315,0,.126,.046,.123,gold)
 }
 box(g,0,1.12,0,1.55,.093,.12,red)
 box(g,0,1.305,0,.16,.28,.097,wood)
 front(g,0,1.315,.064,.112,.192,gold)
 for(let j=-5;j<5;j++){
  let a=j/5,b=(j+1)/5
  for(let l=0;l<2;l++)span(g,[a*.952,1.49+.14*a**4+l*.093,0],[b*.952,1.49+.14*b**4+l*.093,0],.105,l?.21:.165,l?ink:red)
 }
 },1)
}
function mill(m,h,q,t){
 tab(ground,q,()=>{
 let g=rx(m,(1-q)*1.48),r=h*.197
 join(ring(g,8,r,0),ring(g,8,r*.56,h*.8),0xf6edd0)
 join(ring(g,8,r*.79,h*.78),ring(g,8,r*.15,h),0x4e5957)
 for(let i=0;i<8;i++)box(ry(g,i*PI/4),0,h*.365,r*.811,.039,h*.78,.041,wood)
 let f=rz(move(g,0,h*.705,r*1.1),t*.78)
 for(let i=0;i<4;i++){
  const a=ry(rz(f,i*H),.21+1.22*(1-q))
  box(a,0,h*.267,0,.046,h*.56,.052,wood)
  front(a,.051*h,.327*h,0,h*.104,h*.403,0xfff4d9)
  box(a,.108*h,.327*h,0,.023,h*.403,.028,wood)
  for(let j=0;j<6;j++)box(a,h*.051,h*(.125+j*.081),0,h*.105,.021,.026,j===5?red:0xbd844c)
 }
 bead(move(f,0,0,.052),.092,.099,red)
 },1)
}
function walker(m,phase,c,hat=false){
 // Small concertina sleeves and two swinging legs.
 const g=move(m,0,abs(sin(phase))*.024,0)
 for(let k of [-1,1]){
  let f=rz(move(g,0,.128,.032*k),k*sin(phase)*.44)
  box(f,0,-.064,0,.045,.12,.04,ink)
  box(f,.016,-.118,0,.066,.028,.044,0x4d3322)
  let a=rz(move(g,0,.25,.051*k),-k*sin(phase)*.46)
  box(a,0,-.058,0,.06,.125,.036,c)
 }
 join(ring(g,6,.088,.081),ring(g,6,.057,.263),c)
 box(g,0,.184,0,.144,.031,.149,0xffd7a2)
 bead(move(g,0,.321,0),.073,.085,0xffcd96)
 bead(move(g,0,.373,0),.077,.054,ink)
 if(hat)join(ring(g,10,.135,.39),ring(g,10,.016,.47),0xe7b862)
 else bead(move(g,-.05,.414,0),.039,.042,ink)
}
const track=x=>3.672+.201*cos(x*.71)
function carriage(x,t,u,i){
 tab(.538,u,()=>{
 const m=ry(move(I,x,.601,track(x)),Math.atan(.1427*sin(x*.71)))
 const g=rx(m,H*(1-u))
 const verm=0xd33a25
 box(g,0,.013,0,1.36,.083,.45,ink)
 box(g,0,.14,0,1.312,.218,.444,verm)
 box(g,0,.357,0,1.31,.237,.441,ivory)
 box(g,0,.49,0,1.33,.062,.47,verm)
 box(g,0,.543,0,1.284,.067,.425,0x46545a)
 box(g,0,.584,0,.655,.061,.273,0x88918c)
 for(let k of [-1,1]){
  const a=ry(g,k>0?0:PI)
  for(let j=-3;j<=3;j++){
   const x=j*.176
   front(a,x,.357,.225,.131,.166,0x273c47)
   front(a,x,.38,.227,.113,.095,0xf7af48,6)
   if(abs(j)===2){
    front(a,x,.151,.225,.149,.151,0xb32b1b)
    front(a,x,.276,.229,.01,.374,ivory)
   }
  }
  for(let k of [-1,1]){
   front(a,0,.197+.031*k,.235,1.31,.008,gold)
   front(a,.59*k,.119,.235,.098,.034,ink)
  }
  for(let j=-3;j<=3;j++){
   front(a,j*.176,.377,.229,.009,.123,wood)
   if(j%3===0)disk(move(a,j*.176+.029,.363,.23),.024,0x654335,10)
  }
  front(a,0,.196,.232,1.31,.046,ivory)
  disk(move(a,0,.163,.239),.048,gold,12)
  disk(move(a,0,.163,.242),.036,0x893128,12)
  glint(move(a,0,.163,.245),.032)
  for(let l of [-1,1]){
   let wh=move(a,.431*l,-.015,.186)
   disk(wh,.086,ink,10);disk(move(wh,0,0,.004),.049,0xa39e8c,8)
   let end=ry(a,H)
   front(end,l*.104,.361,.657,.191,.172,ink)
   front(end,l*.104,.389,.66,.173,.098,0x668d93)
   disk(move(end,l*.141,.168,.664),.049,0xffdf89,8,6)
  }
 }
 if(i===0){
  span(g,[-.157,.61,0],[.113,.737,0],.028,.067,ink)
  span(g,[.113,.737,0],[-.134,.835,0],.025,.06,ink)
  box(g,-.134,.837,0,.133,.025,.389,ink)
 }
 },-1)
}
function railway(p,t,story){
 for(let j=-24;j<24;j++){
  let u=S(.661+(j+24)*.0025,.77+(j+24)*.0025,p)
  if(!u)continue
  const x=(j+.5)*.26,g=ry(move(I,x,.29,track(x)),Math.atan(.1427*sin(x*.71)))
  let a=rx(g,(1-u)*1.48)
  if(j%3===0&&abs(x-.1)>1.06){
   for(let k of [-1,1])box(a,0,.094,k*.205,.101,.207,.097,wood)
  }
  const m=move(a,0,.161,0)
  box(m,0,.018,0,.268,.089,.626,0x8a5d43)
  box(m,0,.069,0,.119,.05,.554,0xc59368)
  for(let k of [-1,1]){
   box(m,0,.103,k*.185,.271,.044,.047,ink)
   box(m,0,-.061,k*.294,.268,.105,.036,0xa43220)
   if(j%3===0)box(m,-.045,.019,k*.304,.069,.23,.045,ink)
  }
 }
 const u=S(.76,.842,p)
 if(u)for(let i=-1;i<=1;i++)carriage((story===100?3.87*sin(t*.421):trainAt(story))+i*1.391,t,u,i)
}
function villageLife(p,t,story){
 let q=S(.526,.679,p)
 if(q)bridge(.86,1.784,.427,1.387,.677,q,red)

 if(p>.597)gate(ry(move(I,4.074,ground,2.96),-.215),S(.597,.752,p))
 if(p>.488)mill(ry(move(I,-5.356,ground,-.123),.24),2.392,S(.488,.665,p),t)
 if(p>.58)mill(ry(move(I,-4.86,ground,2.549),-.109),1.615,S(.58,.731,p),t*.88)
 railway(p,t,story)
 if(p>.724){
  let f=H*(1-S(.724,.819,p))
  for(let i=0;i<8;i++){
   const x=[-3.72,-4.21,3.81,4.29,5.02,-2.55,2.55,-4.77][i]+sin(t*.454+i*2.41)*.647
   let z=[1.859,1.569,1.601,3.049,2.039,3.081,-1.003,.368][i]
   walker(rx(move(I,x,ground,z),f),9*t+i,[0x425278,0xd95d38,0x913543,0x33847f][i%4],i%3===0)
  }
 }
}
// Paper contacts, flower beds and stones at the foot of the larger folds.
function gardens(p,t){
 for(let i=0;i<83;i++){
  const k=i%2?1:-1,v=hash(i+75),z=hash(110+i)*6.1-1.3
  let x=bank(z,k)+k*(.202+.27*v)
  if(i<32)x=k*(5.45+.717*hash(i*3))
  if(i>59)x=hash(i+67)*11.5-5.75
  if(x>-2.33&&x<-.48&&z<2.2||abs(z-3.68)<.44||abs(z-1.77)<.39||abs(z+.14)<.31||abs(x-stream(z))<width(z)+.13)continue
  let u=S(.381+.03*z,.493+.03*z,p)
  if(!u)continue
  const r=.095+.16*hash(i+9),m=move(I,x,ground-.19*(1-u),z)
  let c=[0x9eac67,0x496f78,0x789477,0xbbab91,0xadc074][i%5]
  bead(m,r,r*.73,c,6)
  for(let j=0;j<6;j++){
   const a=rz(ry(m,j*2.4),.483+.64*hash(i*30+j)+.11*sin(1.56*t+j))
   const top=at(a,0,r*1.62,0),mid=at(a,r*.28,r,.004)
   tri(m,mid,top,0xb5c875);tri(m,top,at(a,-r*.19,r,0),sage)
   if(j===3&&i%2===1)bead(move(a,0,r*1.32,0),r*.32,r*.24,gold,5)
  }
 }
 for(let i=0;i<44;i++){
  let z=-1.05+hash(i*9.7)*5.86,x=bank(z,i%2?1:-1)+(hash(i+6)-.46)*.197
  if(abs(z-3.68)<.3||p<.34+z*.029)continue
  let r=.061+.092*hash(i+71)
  bead(move(I,x,.205,z),r,r*.86,i%3?0x818883:0xacaa9d,5)
 }
 if(p>.5)for(let i=0;i<94;i++){
  let x=11.4*hash(i+152)-5.7,z=hash(i+18)*5.67-1.06
  if(abs(x-stream(z))<width(z))continue
  const r=.05+.075*hash(i+33)
  petal(ry(move(I,x,ground+.007,z),i),r,0xeeeff7)
 }
 if(p>.58){
  let u=S(.58,.712,p)
  for(let j=0;j<8;j++){
   const x=[-1.31,-1.6,-1.81,-2.134,-2.4,-2.72,-3.02,-3.28][j]
   let m=rx(move(I,x,ground+.01,1.831+.157*cos(j*.735)),H*u)
   disk(m,.141,0xcbb790,7)
  }
 }
 for(let k=0;k<2;k++){
  const u=S(.59,.73,p)
  if(!u)continue
  const g=move(I,k?-4.131:4.43,ground,k?1.48:1.512)
  const h=j=>1.198+.402*(j**2)
  for(let a of [-1,1]){
   const b=rz(move(g,1.06*a,0,0),a*1.5*(1-u))
   box(b,0,.8,0,.037,1.6,.042,wood)
  }
  if(p>.66)for(let j=-4;j<=4;j++){
   let x=j/4
   if(j!==4)span(g,[1.06*x,h(x)*u,0],[1.06*(x+.25),h(x+.25)*u,0],.013,.018,ink)
   if(abs(j)!==4){
    let m=rz(move(g,x*1.06,h(x)*u-.114,0),.088*sin(x*6+t*2))
    lantern(m,0,0,0)
   }
  }
 }
}
function cloud(m,r){
 // Long kasumi ribbons, made from stacked scalloped paper cuts.
 for(let [a,b,w] of [[-.23,-.12,.87],[.053,0,1],[.31,.118,.39]]){
  let g=move(m,a*r,b*r,b*.3)
  for(let j=0;j<2;j++){
   let z=-.043*j,y=-.034*j,c=j?0xd0a35d:0xffd796
   front(g,0,y,z,r*w,.139*r,c,5)
   for(let k of [-1,1])disk(move(g,k*w*r*.5,y,z),r*.0696,c,12,5)
  }
 }
}
function sky(p,t){
 const u=S(.429,.676,p)
 if(u){
  for(let i=0;i<4;i++){
   let x=[-4.61,3.66,1.51,-2.52][i]+.508*sin(t*.325+i*3.41)
   let h=[3.68,4.1,3.105,2.394][i]+.068*sin(t*.64+i*1.35)
   let g=rx(move(I,x,.143,-3.246+i*.127),-.54+.032*sin(t*.69+i))
   tab(.149,u,()=>cloud(move(g,0,h*sin(u*H),0),[1.51,1.304,1.027,.835][i]))
  }
 }
 let q=S(.792,.958,p)
 if(!q)return
 // Three folded cranes. Each wing articulates about the body seam.
 for(let j=0;j<3;j++){
  let a=.291*t+.35*j
  let m=ry(move(I,sin(a)*4.831,.36+q*(3.719+.347*sin(t*1.41+j*3)+.237*j),-1.813+1.335*cos(a)),a)
  let head=at(m,.285,.093,0),tail=at(m,-.287,.123,0),b=at(m,-.068,-.052,0)
  tri(head,b,at(m,.119,.006,0),ink)
  tri(tail,b,at(m,.082,.045,0),0x414846)
  tri(head,at(m,.349,.055,0),at(m,.262,.045,0),red)
  for(let k of [-1,1]){
   let f=rx(m,-k*(.349+sin(t*3.47+j)*.63))
   let tip=at(f,-.172,.023,k*.476),elbow=at(f,.077,.05,k*.253)
   tri(at(f,.105,.018,0),at(f,-.13,.0,0),elbow,ivory)
   tri(at(f,-.13,0,0),elbow,tip,0x344346)
  }
 }
 for(let j=0;j<47;j++){
  const z=hash(j*7.334)*6.317-1.667
  let y=.307+((hash(j*17)*3.75-t*.408)%3.75+3.75)%3.75
  const m=ry(move(I,hash(j+3.52)*11-5.52+sin(t*.99+j)*.639,y*q,z+.283*cos(t*1.2+2*j)),t*1.177+j)
  petal(rx(m,t*1.38+j*.209),.111,0xfaffff)
 }
}
function valley(p,t,story,stream){
 river(p,t)
 if(!stream)cache(2,p,()=>flora(p,0))
 if(!stream)cache(1,p,()=>town(p,t))
 villageLife(p,t,story)
 gardens(p,t)
 if(!stream)cache(3,p,()=>vignette(p))
 sky(p,t)
}
