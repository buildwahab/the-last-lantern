import {glint,line} from './cutwork.js'
import {I,move,at,rx,ry,rz,tri,quad,box,flat,front,disk,bead,join,ring,tab,hash,shade,blend,mix,S,clamp,lerp,PI,TAU,H,sin,cos,abs,max,min,ivory,ink,wood,red,gold,count,packed} from './mesh.js'
import {path,lampAt} from './direction.js'
const skin=0xffc58a,coal=0x181222,hair=0x241724,coat=0xe33819,rose=0xbc2311
function band(m,y0,y1,r0,r1,c,n=12,z=1){
 join(ring(m,n,r0,y0,0,PI/n,z),ring(m,n,r1,y1,0,PI/n,z),c)
}
function blossom(m,c,size){
 for(let i=0;i<5;i++){
  const t=i*TAU/5
  disk(move(m,size*cos(t),size*sin(t),0),size*.7,c,6)
 }
 disk(move(m,0,0,.002),size*.64,gold,7)
}
function face(m,t,dad,clock){
 const blink=1-S(.012,.078,abs(sin(clock*1.406+.85)))
 const smile=dad?1:max(S(42.32,43.8,t)-S(46,47,t),S(49,51,t))
 const talk=dad?S(60.08,60.24,t)-S(61.17,61.35,t):S(40.34,40.43,t)-S(41.26,41.43,t)+S(43.22,43.37,t)-S(44.5,44.63,t)+S(65.1,65.24,t)-S(66,66.28,t)
 const y=-.015
 band(m,-.157,-.12,.063,.141,skin,16)
 band(m,-.12,-.058,.141,.186,skin,16)
 band(m,-.058,.096,.186,.192,skin,16)
 band(m,.096,.144,.192,.109,skin,16)
 band(m,-.16,-.155,.01,.065,skin,16)
 for(let k of [-1,1]){
  const e=ry(m,k*.401)
  let closed=max(blink,.99*smile*S(63.11,64.03,t)*(1-S(64.95,65.61,t)))
  if(dad)closed=max(blink,.91*S(62.88,63.4,t))
  let b=move(e,0,y,.193)
  let gaze=dad?-.004:-.005*(S(32,34,t)-S(44,46,t))+.006*S(59,61,t)
  const shy=S(34.5,39,t)*(1-S(42.2,44.5,t))
  // Curved paper eyelids. Keep the brows independent of a blink.
  const lid=x=>.009+.018*(1-x*x)-closed*(.023-.008*(1-x*x))
  if(closed<.73){
   let a=move(b,gaze,.005+.006*shy,.003)
   disk(a,.024,0x3f1d22,18)
   disk(move(a,0,-.004,.001),.018,0x924327,16)
   disk(move(a,0,.005,.002),.0165,0x201422,16)
   disk(move(a,-.008,.011,.003),.0069,0xfff9ed,11)
   disk(move(a,.007,-.008,.003),.0039,0xffd89b,9)
  }
  for(let i=-4;i<4;i++){
   let a=i*.25,d=a+.25
   line(b,a*.027,lid(a),d*.027,lid(d),.005,.005,0x37202a)
  }
  if(!dad){
   line(b,k*.02,lid(.76),k*.031,lid(.76)+.009,.005,.004,0x442327)
   line(b,k*.024,lid(.92),k*.035,lid(.96)+.007,.005,.003,0x442327)
  }
  let brow=rz(move(b,.001,.051+.005*k*shy,.002),k*(-.067-.308*shy+.129*smile))
  for(let j=-2;j<2;j++){
   let a=j*.5,v=a+.5
   line(brow,a*.023,.005*(1-a*a),v*.023,.005*(1-v*v),0,dad?.009:.0058,0x5e3027)
  }
  let cheek=ry(m,k*.678)
  for(let j=0;j<4;j++)disk(move(cheek,0,-.051,.19+j*.0004),.032-.005*j,[0xffb481,0xffa578,0xfb9070,0xf38765][j],16)
  for(let j=-1;j<=1;j++)line(cheek,.011*j-.006,-.056,.011*j,-.048,.193,.0024,0xffc28b)
  bead(move(m,k*.177,-.032,.014),.033,.045,skin,8)
 }
 tri(at(m,-.008,-.041,.19),at(m,.008,-.041,.19),at(m,0,-.034,.202),0xe6895d)
 let b=move(m,0,-.081,.175)
 for(let j=-4;j<4;j++){
   let a=j/4,x=(j+1)/4
   line(b,a*.029,a*a*(smile-.25)*.016,x*.029,x*x*(smile-.25)*.016,.003,.0052,0x742833)
 }
 if(talk>.06)disk(move(b,0,.003,.006),talk*(.008+.007*abs(sin(t*13))),0x6b2526,9)
 band(m,.082,.143,.215,.18,hair,16)
 band(m,.143,.194,.18,.106,hair,16)
 band(m,.194,.207,.106,.001,coal,16)
 for(let i=-12;i<12;i++){
  let a=i*TAU/24,l=ry(m,a),z=abs(a)
  let h=z<.94?.059+.023*hash(i):dad?-.061:-.145+.016*cos(i*5)+.014*sin(3*clock+i*.56)
  let r=z<.94?.196:dad?.202:.235
  let c=i%3?hair:0x352334
  quad(at(l,-.031,.113,.209),at(l,.031,.113,.209),at(l,.029,h,r),at(l,-.038,h+.009,r),c)
  for(let k=-1;k<=1;k++){
    let d=.018*k
    tri(at(l,d-.005,.107,.215),at(l,d+.003,.117,.215),at(l,d-.009,h+.003,r+.003),k===0?0x412932:0x382234)
    tri(at(l,d-.002,.14,.199),at(l,d+.011,.134,.198),at(l,d+.009,.186,.134),0x563241)
  }
  if(z<.94)tri(at(l,-.035,h+.018,r+.003),at(l,.032,h+.022,r+.006),at(l,.012,h-.009,r+.007),c)
  if(z>=.94)tri(at(l,-.038,h+.009,r),at(l,.029,h,r),at(l,.013,h-.019,r*.96),coal)
 }
 if(!dad){
  const pin=move(ry(m,.938),0,.039,.244)
  for(let j=-1;j<=1;j++){
   line(pin,0,0,.028*j,-.068+.011*abs(j),0,.003,gold)
   disk(move(pin,.028*j,-.068+.011*abs(j),.003),.006,ivory,10)
  }
  blossom(move(pin,.029,.019,.004),ivory,.023)
  blossom(move(pin,-.004,.002,.009),0xff4726,.033)
  blossom(move(pin,-.004,.002,.012),0xff9568,.019)
  disk(move(pin,-.004,.002,.016),.011,0xffd850,12)
 }
 else {
  band(m,.087,.17,.203,.248,0x122739)
  band(m,.16,.207,.249,.156,0x1f3447)
  band(m,.205,.208,.156,.001,ink)
  band(m,.096,.117,.219,.227,gold)
  box(m,0,.081,.178,.358,.022,.207,0x102433)
  disk(move(m,0,.154,.242),.033,gold,12)
  disk(move(m,0,.154,.244),.026,ink,12)
  glint(move(m,0,.154,.246),.025)
  band(m,.182,.189,.214,.197,0xc49b5f,16)
 }
}
function scarf(m,t,moving){
 band(m,.432,.506,.139,.162,rose,16)
 band(m,.492,.545,.169,.149,0xf8451d)
 for(let j=0;j<32;j++){
  let q=ry(m,j*TAU/32)
  line(q,0,.439,-.017,.492,.16,.003,0xfa6442)
  front(rz(move(q,0,.51,.165),PI/4),0,0,0,.007,.007,gold)
 }
 band(m,.485,.492,.164,.161,0xb51b26,20)
 let f=move(m,.054,.472,-.101)
 const lift=.37+moving*.63+.47*(S(22,23.42,t)-S(24.65,25,t))
 for(let i=0;i<10;i++){
  let a=.19*sin(3.82*t-i*.968)-(.75-lift*.9)*.269
  f=rx(ry(f,.053*sin(i*1.48+t)),a)
  const d=.046
  quad(at(f,-.055,0,0),at(f,.055,0,0),at(f,.055,0,-d),at(f,-.055,0,-d),i===8?gold:i%2?0xff4726:coat)
  for(let k of [-1,1])flat(f,.046*k,.002,-d*.5,.004,d,0xffae58)
  f=move(f,0,0,-d)
 }
 for(let j=-3;j<=3;j++)flat(f,.014*j,.001,-.021,.007,.052,rose)
}
function puppet(m,t,clock,step,moving,dad=false){
 let lean=dad?.101*S(60,62,t):.307*(S(32.34,35,t)-S(42.26,44,t))+.364*(S(44.4,46,t)-S(46,47.9,t))
 const reach=dad?S(60.1,62,t):S(44.7,46.14,t)
 let g=move(m,0,.032*moving*abs(sin(step))-.05*lean,0)
 for(let k of [-1,1]){
  const a=rx(move(g,k*.062,.223,0),k*.66*sin(step)*moving)
  box(a,0,-.096,0,.069,.194,.077,0x252439)
  box(a,0,-.184,.015,.083,.08,.117,0x39202a)
  box(a,0,-.212,.023,.091,.026,.136,ink)
  for(let j=0;j<2;j++)front(a,0,-.189+.019*j,.076,.079,.007,0xa1633a)
  band(a,-.153,-.121,.056,.056,ivory,8)
 }
 let b=rx(move(g,0,.218,0),lean+.027*sin(clock*2.29)),top=move(b,0,-.218,0)
 const c=dad?0x15476a:coat
 const low=ring(top,18,.186,.19,.121,0,.9),mid=ring(top,18,.12,.347,0,0,.91)
 join(low,mid,c)
 join(low,ring(top,18,.188,.228,.118,0,.9),ivory)
 join(mid,ring(top,18,.129,.448,0,0,.88),c)
 band(top,.446,.49,.138,.088,c,12,.89)
 band(top,.343,.377,.129,.127,dad?ink:rose,12)
 for(let j=0;j<3;j++)disk(move(top,0,.34+j*.037,.123),.012,gold,7)
band(top,.356,.361,.132,.13,gold,24)
 band(top,.341,.344,.132,.132,0xffd48a,24)
 if(!dad){
  // Washi appliqué. Petals follow the pleats, with individual centres.
  for(let j=0;j<19;j++){
   const f=ry(top,j*TAU/19), y=.257+.021*sin(j*3.712)
   let g=move(f,0,y,.166-.026*abs(cos(j*TAU/19))*.52-(y-.25)*.3)
   blossom(g,j%2?0xffb35b:ivory,.009+.005*hash(j))
   blossom(move(g,.018,.016,-.003),0xffcf95,.006)
   line(g,.009,.021,.013,-.021,.003,.002,gold)
  }
  for(let k of [-1,1]){
   let g=ry(top,k*.49)
   line(g,-.036,.435,.012,.382,.122,.018,0xffba62)
   for(let j=0;j<3;j++)glint(move(g,k*.024,.382+j*.022,.122),.006)
  }
  band(top,.193,.209,.181,.181,0xaf2030,24,.93)
  band(top,.211,.217,.184,.183,gold,24,.94)
 }else{
  for(let k of [-1,1]){
   line(top,k*.059,.45,.0,.36,.128,.013,gold)
   line(top,k*.075,.425,k*.115,.432,.094,.018,ivory)
   front(top,k*.065,.386,.112,.041,.017,0xdda251)
  }
 }
 for(let k of [-1,1]){
  const wave=dad?.34*sin(5*t)*moving:k===1?.83*(S(22,23.13,t)-S(23.7,24.46,t)):0
  const stretch=reach*(dad?.856:k===-1?1:.77)
  const arm=rx(rz(move(top,k*.119,.427,0),k*(.178-.43*stretch)),-.091-.588*k*moving*sin(step)-stretch*1.305-wave)
  band(arm,-.179,.002,.069,.038,c,10)
  band(arm,-.191,-.159,.069,.071,ivory,10)
  band(arm,-.155,-.148,.072,.071,gold,14)
  for(let j=0;j<6;j++)blossom(move(ry(arm,j*1.047),0,-.121,.064),dad?gold:ivory,.008)
  bead(move(arm,k*.023,-.191,.027),.018,.029,skin,8)
  bead(move(arm,0,-.196,0),.044,.049,skin,10)
 }
 if(!dad)scarf(top,clock,moving)
 const nod=.099*sin(clock*2.16)*(1-moving)*(.25+S(36,42,t))+(dad?.139:-.164)*S(59,61,t)
 const turn=dad?-.056*sin(clock*2):.18*sin(clock*.89)+.422*(S(31.33,33.4,t)-S(43.6,45.28,t))
 face(rz(ry(rx(move(top,0,.633+.009*cos(clock*2),.012),nod),turn),dad?-.065:.163*(S(34,37,t)-S(42.4,44,t))+.045*sin(clock*1.94)),t,dad,clock)
}
function lamp(m,t,clock){
 const c=0xff9421
 const n=32,r=y=>.144*Math.sqrt(max(.09,1-.67*(y/.149)**2))
 for(let i=0;i<12;i++){
  let y=-.15+.025*i
  let a=ring(m,n,r(y),y),b=ring(m,n,r(y+.025),y+.025)
  for(let j=0;j<n;j++){
   const k=(j+1)%n
   quad(a[j],a[k],b[k],b[j],i%2?c:0xffb03f,7)
   quad(a[j],a[k],mix(a[k],b[k],.114),mix(a[j],b[j],.114),0x88402c,7)
  }
 }
 for(let j=0;j<10;j++){
  let q=ry(m,j*TAU/10)
  for(let k=0;k<14;k++){
   let y=-.147+.021*k
   quad(at(q,-.00145,y,r(y)+.001),at(q,.00145,y,r(y)+.001),at(q,.00145,y+.021,r(y+.021)+.001),at(q,-.00145,y+.021,r(y+.021)+.001),gold)
  }
 }
 for(let v of [-1,1]){
  band(m,.153*v,.18*v,.092,.072,0x80241a)
  band(m,.151*v,.16*v,.099,.098,gold)
 }
 for(let i=-5;i<5;i++){
  let a=i*PI/10
  const l=rz(move(m,.088*sin(a),.176+.093*cos(a),0),-a)
  box(l,.013,0,0,.033,.009,.01,wood)
 }
 for(let i=-2;i<=2;i++)box(move(m,i*.008,-.228,.009*sin(clock*6+i*.2)),0,0,0,.007,.109,.007,red)
 for(let j=0;j<8;j++){
  let f=ry(m,j*PI/4)
  let a=move(f,0,-.017,.146)
  disk(a,.033,0x922225,16)
  disk(move(a,0,0,.001),.029,0xffb448,16)
  blossom(move(a,0,0,.003),0xc92118,.015)
  glint(move(f,0,.058,.14),.019,ivory)
  glint(move(f,0,-.074,.135),.015,gold)
 }
 const wrap=S(45.7,47.3,t)
 if(wrap)band(m,-.135,-.139+.065*wrap,.139,.143,red,16)
}
export function characters(p,t,clock){
 let start=count
 let {x,y,z,yaw,moving,step}=path(t)
 tab(.292,S(.763,.926,p),()=>puppet(ry(move(I,x,y,z),yaw),t,clock,step,moving))
 const q=S(58.49,60.69,t)
 if(q>0){
  let dad=ry(move(I,2.783,.308,3.47-1.621*q),-.312-q*.536)
  dad=dad.map((v,i)=>i<3?v:v*1.273)
  tab(.298,S(0,.32,q),()=>puppet(dad,t,clock,q*11,1-S(.66,1,q),true))
 }
 for(let j=start*4+3;j<count*4;j+=4)packed[j]|=8<<24
 let l=lampAt(t)
 let base=move(I,...l)
 tab(.292,S(.752,.95,p),()=>lamp(ry(base,.256*sin(clock*2)),t,clock))
 const v=S(33.2,36.5,t)*(1-S(44.51,47.36,t))
 if(v>0){
  let z=move(base,.022*sin(37*clock)*(1-S(40,44,t)),v*(.439+.048*sin(clock*3)),.061)
  let m=rz(ry(z,-.087),sin(clock*3)*.17)
  let last=at(m,0,.141,0)
  for(let i=1;i<=10;i++){
   const a=PI*i/5,r=i%2?.069:.141
   let next=at(m,r*sin(a),r*cos(a),0)
   tri(last,next,at(m,0,0,.056),i%2?0xffed99:0xffb742,9)
   tri(last,next,at(m,0,0,-.02),0xffb540,9);last=next
  }
  for(let k of [-1,1]){
   disk(move(m,k*.026,.007,.062),.01,0x50241b,14)
   disk(move(m,k*.026-.003,.011,.066),.0035,ivory,9)
   disk(move(m,k*.043,-.007,.041),.007,0xff8050,10)
   line(m,0,-.024,k*.01,-.023+.009*S(41.8,44.8,t),.053,.003,0x954622)
  }
  for(let j=0;j<11;j++){
   let a=j*TAU/11+.43*clock,r=.142+.061*hash(j+3)
   glint(move(m,r*cos(a),r*sin(a),-.034),.009+.016*abs(sin(clock*2.61+j)),ivory)
  }
 }
}
export function weather(p,t){
 const u=S(.28,.68,p)
 for(let i=0;i<1256;i++){
  const x=hash(i+.83)*18-9+.58*sin(t*.77+i*6)+.13*sin(t*1.87+i*.51),z=hash(i-4.806)*10-5
  const y=.16+u*(((9*hash(i*2.6)-t*(.219+.29*hash(i+4.75)))%7+7)%7)
  const a=move(I,x,y,z),r=.003+.009*hash(i*.51)+.009*hash(i*.96)**7
  if(i%19===0){
   let b=rz(rx(a,.12*sin(i+t)),t*.36+i)
   for(let k=0;k<6;k++){
    const d=rz(b,k*PI/3)
    front(d,0,r*.9,0,r*.21,r*2,ivory,10)
    for(let w of [-1,1])line(d,0,r*.88,w*r*.54,r*1.34,0,r*.157,ivory,10)
   }
   continue
  }
  tri(at(a,-r,0,0),at(a,0,1.4*r,0),at(a,r,0,0),ivory,10)
  if(i%19===0){
   let b=rz(rx(a,.12*sin(i+t)),t*.36+i)
   for(let k=0;k<6;k++){
    const d=rz(b,k*PI/3)
    front(d,0,r*.9,0,r*.21,r*2,ivory,10)
    for(let w of [-1,1])line(d,0,r*.88,w*r*.54,r*1.34,0,r*.157,ivory,10)
   }
   continue
  }
  tri(at(a,-r,0,0),at(a,0,-1.4*r,0),at(a,r,0,0),ivory,10)
 }
}
