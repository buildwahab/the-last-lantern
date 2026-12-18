import {leaf} from './book.js'
// More than one ply at each contour. Small chamfers show the unprinted
// stock under the indigo and gold. Coordinates follow the parent's hinge.
import {I,move,at,rx,ry,rz,tri,quad,box,flat,front,disk,bead,join,ring,tab,hash,shade,blend,mix,S,clamp,lerp,PI,TAU,H,sin,cos,abs,max,min,sqrt,ivory,ink,wood,red,gold} from './mesh.js'
const gilt=0xffcc72,white=0xfff7e7,teal=0x215167
export function line(m,x,y,X,Y,z,r,c,k=0){
 let a=X-x,b=Y-y,f=r*.5/Math.max(.0001,Math.hypot(a,b))
 quad(at(m,x-b*f,y+a*f,z),at(m,x+b*f,y-a*f,z),at(m,X+b*f,Y-a*f,z),at(m,X-b*f,Y+a*f,z),c,k)
}
export function glint(g,r,c=gilt,k=12){
 for(let j=0;j<4;j++){
  let m=rz(g,H*j)
  tri(at(m,0,r*(j%2?.63:1),0),at(m,-.147*r,0,0),at(m,.147*r,0,0),c,k)
 }
}
function cycle(g,x,y,r,t,c,k=12,n=58,a=0,b=TAU){
 for(let i=0;i<n;i++){
  let u=a+i*(b-a)/n,v=a+(i+1)*(b-a)/n
  quad(at(g,x+r*cos(u),y+r*sin(u),0),at(g,x+r*cos(v),y+r*sin(v),0),at(g,x+(r+t)*cos(v),y+(r+t)*sin(v),0),at(g,x+(r+t)*cos(u),y+(r+t)*sin(u),0),c,k)
 }
}
// A circular leaf lifts on an arm, exposing two foil rings behind it.
export function moon(p){
 let u=S(.006,.354,p)
 if(!u)return
 let f=S(0,.95,u),v=1-f
 let x=5.46-4.32*f,z=-3.34-1.35*f
 let a=rx(move(I,x,.24+4.03*sin(H*f),z),-1.482*v-.25*f)
 disk(move(a,0,0,-.041),1.244,0xd78940,76,12)
 disk(a,1.22,0xffdd92,92,5)
 cycle(move(a,0,0,.004),0,0,1.195,.016,0xffffc7)
 for(let j=0;j<2;j++)cycle(rz(move(a,0,0,-.033*j),.49*j),0,0,1.295+.128*j,.011-.004*j,gilt,12,92,.04,6.224)
 for(let i=0;i<50;i++){
  const w=TAU*i/50,g=rz(a,w)
  if(i%5===0)glint(move(g,0,1.422,.009),i%10?.052:.096)
  else front(g,0,1.36,0,.009,.03+hash(i)*.057,gilt,12)
 }
}
// Staggered long V-fold silhouette cards. Snowcaps are a separately cut ply.
export function distance(p){
 for(let j=0;j<4;j++){
  const f=S(.059+.048*j,.237+j*.038,p)
  if(!f)continue
  const m=rx(move(I,0,.128+.1*(1-f),-4.84+j*.366),(1-f)*H)
  const height=x=>.085+(1.76-.336*j+(.483+.176*sin(x*4-j))*sin(x*2.36+3*j)+.17*cos(x*5.97+j)+.74*abs(x/8))*min(1,2.7*(8.06-abs(x)))
  for(let n=0;n<108;n++){
   let x=-8+16*n/108,b=x+16/108
   let y=height(x),Y=height(b),z=n%2?.074:0,Z=.074-z
   const c=[0x718caf,0x426688,0x315577,0x183e55][j]
   quad(at(m,x,0,z),at(m,x,y,z),at(m,b,Y,Z),at(m,b,0,Z),shade(c,1.17+.117*sin(x*7)))
   quad(at(m,x,y,z+.002),at(m,x,y-.022,z+.005),at(m,b,Y-.022,Z+.006),at(m,b,Y,Z+.004),j===0?gilt:0xc1dcec)
   if(j<2&&y>1.66)tri(at(m,x,y,z+.006),at(m,b,Y,Z+.006),at(m,x+.038,y-.065-hash(n)*.45,z+.019),0xf7fbff)
   if(j>0&&abs(x)<7.8)for(let t=0;t<2;t++){
    const d=.08+.276*hash(5*n+j+t*89),a=move(m,x+t*.06,lerp(y,Y,.42*t)-.067,.091)
    for(let b=0;b<3;b++){
     let w=d*(.201-.036*b),h=d*b*.22
     tri(at(a,0,h+.58*d,0),at(a,-w,h,.003),at(a,w,h,.003),b===2&&t?0xc8e5ee:shade(c,.69))
    }
   }
  }
 }
}
export function flecks(p,t){
 if(p>.01&&p<.94){
  // A fine gold cord stitches an arc from the lantern to the moon,
  // sweeps the river and falls back into the gutter of the book.
  const wave=S(.01,.139,p)*(1-S(.633,.94,p))
  for(let j=0;j<3;j++){
   let prev=null
   for(let i=0;i<126;i++){
    let w=i/126,v=2.6*p-w*.669-j*.052
    if(v<0||v>1.86)continue
    let a=v*4.1
    let x=5.5*cos(a)-.741*sin(9*v),z=-3.34+v*3.744+.483*sin(a*2)
    let y=.29+2.966*sin(v*PI)**2+.536*sin(3*v+j*.39)+.189*j
    let width=(.016+.016*sin(w*7+j))*wave*(1-w)
    let point=[x,y,z]
    if(prev)quad(prev,point,[x,y+width,z+.012],[prev[0],prev[1]+width,prev[2]+.012],0xffdc7b,12)
    prev=point
    if(i%3===0){
      let g=move(I,x+(hash(i+2)-.5)*w,y+w*.69*sin(i+a),z)
      glint(rx(g,-.67),(.024+.095*hash(i+9)**3)*wave*(1-w),i%2?gilt:0xfffae4)
    }
   }
  }
 }
 let wave=S(.0001,.12,p)*(1-S(.78,.99,p))
 let wake=S(42,48,t)*(1-S(54,59,t))
 if(!wave&&!wake)return
 for(let i=1;i<302;i++){
  let q=hash(i*347),x=hash(i)*14.7-7.3,z=hash(16*i+77)*8.3-4
  let y=.3+q*(2.14+sin(i)*1.4)
  if(wave){
   let a=TAU*(2*p+q)
   x=lerp(5.8,x,S(0,.45,p))+.84*sin(a)
   z=lerp(-3.32,z,S(0,.48,p))+.59*cos(a)
   y+=1.53*sin(p*PI)+.14*cos(i+t*2)
  }else{
   let a=i*38+t*(.9+.17*q),v=(q+t*.28)%1
   x=-2.07+(.11+v*1.3)*sin(a)+3.6*S(50,57,t)
   y=.683+v*1.94;z=-.5+.48*cos(a)+2.2*S(49,53,t)
  }
  let r=(.011+.062*hash(i+5)**5)*(wave?1.92:1)*max(wave,wake)*(.38+.62*abs(sin(t*2.76+i)))
  glint(rz(rx(move(I,x,y,z),-.213-.822*wave),.33*sin(i+t*1.3)),r,i%3?0xffcd65:white)
 }
}
// Accordion-fan boughs with irregular die-cut tips. Each snowy upper
// fold has an exposed warm-white lip and a backing of dark pine ink.
export function pineCrown(m,h,u,t){
 let g=rx(m,(1-u)*1.55+.014*sin(t*1.51+m[0]*3))
 box(g,0,.35*h,0,.049*h,h*.7,.048*h,0x603320)
 for(let j=0;j<5;j++){
  let d=move(g,0,h*(.28+.149*j),0)
  let a=h*(.325-.048*j),b=h*(.33-.038*j),n=32
  const spread=H*(1-S(.05,.92,u))*.59
  let last
  for(let i=0;i<=n;i++){
   let w=TAU*i/n+.45*j,k=(i%n)+71*j
   let f=i%2?1:.671
   let r=a*(f+hash(k*.761)*.17)*cos(spread)
   let y=.113*b*(i%2?-1:1)+b*(hash(k)*.31-.1)+a*sin(spread)
   const pt=(s,v,off=0)=>at(d,r*s*cos(w),y*(1-s)+s*y+(b-y)*(1-s)+v,r*s*sin(w)+off)
   let snow=(i%2?.803:.58)+.174*hash(k+90)
   let arr=[pt(1,0),pt(1,-.015*h),pt(snow,.008*h),pt(snow,.022*h),pt(.4,.019*h)]
   if(i){
    const col=shade(j<2?0x173b40:0x1b5553,.83+.35*hash(i+j))
    quad(last[0],arr[0],arr[1],last[1],0x122f3b)
    quad(last[0],arr[0],arr[2],last[2],col)
    quad(last[2],arr[2],arr[3],last[3],i%2?0xb4cdd1:0x96b6bc)
    quad(last[3],arr[3],arr[4],last[4],shade(0xf6faff,.85+hash(k*9)*.18))
    tri(last[4],arr[4],at(d,0,b+.024*h,0),white)
    if(i%2)tri(arr[2],mix(arr[2],last[2],.185),arr[0],0xd3e8dc)
   }
   last=arr
  }
 }
}
// Gnarled boughs with slits cut into each fan of needles, red winter berries.
export function matsu(m,h,u,t,seed){
 let trunk=rx(m,(1-u)*(m[2]>3?-1:1)*1.44+.017*sin(1.6*t+seed))
 const pos=v=>move(trunk,h*(.074*sin(v*7+seed)-.074*sin(seed)),v*h,.053*h*sin(v*6))
 for(let j=0;j<6;j++){
  join(ring(pos(j/6),7,h*(.054-.006*j),0),ring(pos((j+1)/6),7,h*(.048-.006*j),0),j%2?0x67382c:0x492825)
 }
 for(let i=0;i<11;i++){
  let a=seed+2.387*i
  let base=pos(.29+.065*i)
  let branch=rz(ry(base,a),-u*(1.23+sin(i)*.27))
  let w=h*(.382-.016*i)
  let end=move(branch,0,w,0)
  join(ring(branch,5,h*.024,0),ring(end,5,.012*h,0),wood)
  for(let k=0;k<3;k++){
   let b=ry(rz(end,u*(1.23+sin(i)*.27)),2.1*k)
   let f=rx(move(b,.06*h,.048*h*k,0),-.23+.32*sin(k+i))
   let r=h*(.1+.075*hash(i*3+seed+k)),last
   for(let j=0;j<=16;j++){
    let v=j*TAU/16,c=j%2?1:.67
    let y=.13*r*sin(v*3),x=c*r*cos(v),z=c*r*sin(v)
    let A=at(f,x,y,z),B=at(f,x*.79,y+r*.221,z*.81),D=at(f,0,r*.45,0)
    if(j){
     tri(last[0],A,at(f,0,-.18*r,0),0x194249)
     quad(last[0],A,B,last[1],j%2?0x245657:0x193a43)
     tri(last[1],B,D,j%3?white:0xd0e6f0)
    }
    last=[A,B]
   }
   if(k===0)for(let j=0;j<4;j++)disk(move(f,.044*h*cos(2.35*j),-.011*h+.024*h*sin(j),r*.84),.017*h,j%3?0xed4927:0xffbe6f,6)
  }
 }
}
// Paper garden. Two-ply rosettes and bent stems emerge on the same
// crease as the path. No plant is glued into the space under Mina's feet.
function bush(m,r,seed){
 for(let j=0;j<12;j++){
  let q=ry(m,j*2.39+seed),h=r*(.35+.51*hash(seed*j+9)),b=r*(.41+.68*hash(j+3*seed))
  let tip=at(q,0,h,b),v=at(q,0,h*.86,b*.43)
  for(let k of [-1,1]){
   let a=at(q,.177*k*r,h*.56,b*.39)
   tri(q,a,v,k>0?0x245455:0x21615e)
   tri(a,v,tip,k>0?0x447e72:0x33665b)
   tri(a,tip,mix(v,tip,.52),j%5?0xc4dfdc:gilt)
  }
  if(j%3===0){
   let g=move(q,0,h*.9,b*.56)
   for(let k=0;k<4;k++){
    let f=move(g,r*.128*cos(2*k),r*.092*sin(2*k),k*.021*r)
    disk(f,.102*r,k%2?0xff391d:0xb32129,7)
    disk(move(f,-.031*r,.039*r,.003),.03*r,ivory,5)
   }
  }
 }
}
function toro(m,h){
 let l=ring(m,8,h*.152,0)
 for(let [y,r,c] of [[.08,.15,0x72818c],[.116,.08,0xe5ede9],[.497,.067,0x969ca0],[.535,.154,0x556b77],[.584,.155,0xeff9ff],[.61,.112,0x56697a]]){
  let a=ring(m,8,h*r,h*y);join(l,a,c);l=a
 }
 for(let i=0;i<4;i++){
  let b=ry(m,H*i)
  front(b,0,h*.693,h*.089,h*.172,h*.167,0xffc362,6)
  front(b,0,h*.69,h*.091,h*.013,h*.18,ink)
  box(b,h*.093,h*.69,h*.093,h*.022,h*.203,h*.022,0x553026)
 }
 join(ring(m,8,.228*h,.79*h),ring(m,8,.067*h,.909*h),0x334251)
 join(ring(m,8,.225*h,.81*h),ring(m,8,.067*h,.942*h),ivory)
 bead(move(m,0,h*.955,0),.046*h,h*.098,gilt)
}
export function gardens(p){
 if(p<.4)return
 const u=S(.4,.672,p)
 for(let i=0;i<67;i++){
  let k=i%2?1:-1,z=-1.33+6.17*hash(i+134)
  let x=.02+.87*sin(z*.904-.34)+k*(1.04+.14*cos(z*1.2)+.074*sin(3.4*z)+.13*S(1,5,z))
  if(i>35){x=k*(5.6+hash(3*i)*.73);z=-1+5.9*hash(113+i)}
  if(i>51){x=i%2?-2.24-.6*hash(3*i):2.117+hash(i)*1.34;z=.43+hash(i*7+264)*2.8}
  if(abs(z-1.8)<.46||abs(z-3.68)<.39||x<0&&x>-2.12&&z<1.29)continue
  const b=rx(move(I,x,.284,z),H*(1-u))
  bush(b,.106+.136*hash(i+89),i)
 }
 for(let [x,z,h] of [[-2.51,-.83,.64],[-1.01,2.34,.79],[2.92,1.245,.59],[-2.86,1.188,.52],[3.764,2.663,.63],[1.11,-.48,.78],[-5.25,1.59,.7],[4.003,4.434,.63],[-3.81,4.3,.6]]){
  let w=S(.51+.01*z,.69+.01*z,p)
  if(!w)continue
  let g=rx(move(I,x,.292,z),H*(1-w))
  toro(g,h);bush(move(g,-.09,.015,.089),.11,51)
 }
 for(let bank of [-1,1]){
  for(let i=0;i<12;i++){
   const x=bank*(2.1+.293*i),z=1.83+.121*sin(i*.476)
   let g=rx(move(I,x,.294,z),H)
   for(let k of [-1,1]){
    let a=move(g,.046*k,.113*k,.002)
    disk(a,.111,0xa9b5b1,7)
    disk(move(a,.008,0,.004),.105,0xe6d9b5,7)
   }
  }
 }
 for(let i=0;i<24;i++){
  const k=i%2?1:-1,x=k*(2.616+i*.123),z=3.296+.12*cos(i)
  if(abs(x-4.06)<.65)continue
  let m=rx(move(I,x,.292,z),H*(1-u))
  box(m,0,.158,0,.044,.34,.045,0x613a2b)
  box(m,0,.334,0,.054,.043,.056,white)
  for(let y of [.117,.235])front(m,0,y,0,.25,.041,wood)
 }
 // Silver and apricot foil ripples in the stream, with staggered strokes.
 for(let i=0;i<258;i++){
  let z=hash(i+5)*6.51-1.59,x=.02+.87*sin(z*.904-.34)+(hash(i+51)-.5)*1.31
  flat(ry(move(I,x,.192,z),-.28+.22*sin(z*1.81)),0,0,0,.021+.153*hash(i*3),.003+.015*hash(i),i%17?0x90dae0:gilt,3)
 }
}
export function eaves(g,w,d,h,temple){
 const c=temple?0x983427:0x614236
 for(let i=-5;i<=5;i++){
  let b=move(g,i*w*.094,.06*h*abs(i*.2)**3,0)
  box(b,0,-.043,0,.043,.053,.266,c)
  front(b,0,-.036,.134,.038,.033,i%3?ivory:gilt)
  front(b,0,-.081,.038,.061,.035,c)
 }
 front(g,0,-.096,.052,w*.994,.014,temple?gilt:0xf6aa55)
}
export function sill(m,k,w,h,temple){
 const g=ry(m,k===1?0:PI),c=temple?red:0x663b32
 for(let i=-8;i<=8;i++){
  let x=i*w/17.2
  front(g,x,h*.19,.039,.018,.209*h,c)
  if(i%2===0)front(g,x,h*.826,.038,.033,.033,gilt)
 }
 for(let y of [.088,.306,.844,.87])front(g,0,h*y,.041,w,.015,c)
 if(!temple&&k===1)for(let j=-1;j<=1;j++){
  let g2=move(g,-.12*w+j*w*.066,h*.435,.066)
  front(g2,0,0,0,w*.059,h*.144,0x144960)
  front(g2,0,-h*.056,.001,w*.059,.011,gilt)
  disk(move(g2,0,h*.009,.002),.019,ivory,7)
 }
}
