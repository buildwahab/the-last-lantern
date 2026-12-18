// Die lines measured in points on the 1122 x 1402 frontispiece. The lifted
// stock is segmented into rows of real facets. The upper edge of one row
// is also the hinge for the next. The rows pleat into narrow slots in the
// illustration as the larger mountain and town assemblies lock in place.
import {at,move,I,tri,quad,hash,mix,PI,H,TAU,sin,cos,S,abs,max,min,lerp,ivory} from './mesh.js'
import {leaf} from './book.js'
const px=8.4*.922/1122, py=10.2*.942/1402
const X=u=>.3444+px*u, Z=v=>-4.8042+py*v
const ridge=[[304,295,317],[309,267,340],[330,242,368],[359,198,413],[392,130,485],[428,86,570],[458,89,592],[496,86,563],[518,94,504]]
const temple=[[276,1029,1032],[338,1024,1038],[358,1006,1059],[375,966,1096],[384,989,1073],[388,994,1062],[402,994,1062],[414,966,1098],[421,983,1074],[425,987,1070],[437,987,1070],[450,960,1102],[461,978,1082],[466,983,1079],[495,976,1078],[524,920,1094],[548,839,1095],[564,814,1097]]
const houses=[[569,997,1022],[579,981,1071],[600,973,1089],[621,952,1106],[658,916,1105],[668,939,1091],[683,901,1093],[710,895,1091],[727,860,1096]]
const span=[[698,812,850],[704,769,910],[718,719,939],[737,703,947],[754,701,944],[770,684,968],[799,664,993]]
const girl=[[539,317,353],[544,291,380],[554,277,396],[571,266,405],[604,257,413],[626,232,423],[646,239,421],[659,235,404],[675,249,420],[681,283,432],[698,267,433],[726,239,442],[747,249,446],[766,259,457],[779,254,507],[810,248,506],[834,232,497],[873,229,482],[900,258,459],[971,225,461],[1012,206,469],[1052,207,481],[1083,272,454],[1094,283,392],[1146,280,387],[1156,271,391],[1212,280,382],[1248,272,405],[1263,325,403]]
const scarf=[[662,7,37],[681,7,105],[709,4,310],[734,2,307],[744,74,304],[755,122,273],[775,36,266],[796,14,236],[836,4,155],[896,31,90],[916,56,74]]
const lamp=[[769,543,552],[781,489,569],[801,490,579],[831,536,596],[850,528,603],[872,501,621],[901,483,637],[934,489,640],[967,504,617],[988,533,595],[1001,552,573],[1092,538,566]]
function layer(rows,p,start,collapse,finish,slide,reach,pleats,stack=0){
 if(p<=start||p>=finish)return
 const open=S(start,collapse,p),fold=S(collapse,finish,p)
 const body=rows===girl||rows===scarf||rows===lamp
 const band=body?girl:rows
 const bottom=band.at(-1)[0],top=band[0][0],count=16,spine=Z(bottom)
 const phase=1.15*open+.42*fold,drop=S(.76,1,fold)
 const tuck=(.5*PI)*S(.0,.91,fold)
 // Evenly spaced accordion folds allow the opposing pairs to close exactly.
 let z=spine+reach*open, rise=0,prev
 const limits=v=>{
  const i=max(0,min(rows.length-2,rows.findLastIndex(r=>r[0]<=v)))
  const [s,a,b]=rows[i],[t,c,d]=rows[i+1]
  return [lerp(a,c,(v-s)/(t-s)),lerp(b,d,(v-s)/(t-s))]
 }
 let prevV=bottom
 for(let j=0;j<=pleats;j++){
  let low=bottom-(bottom-top)*j/pleats, high=low+(bottom-top)/pleats
  let angle=phase+((j%2)?-1:1)*tuck
  let steps=j?[...rows.filter(row=>row[0]>low&&row[0]<high).map(row=>row[0]).reverse(),low]:[bottom]
  for(let v of steps){
   if(v<rows[0][0]-.0001)break
   const d=(prevV-v)*py
   z-=d*cos(angle);rise+=d*sin(angle)
   if(v>rows.at(-1)[0]+.0001){prevV=v;continue}
   let [l,r]=limits(v),line=[]
   for(let i=0;i<=count;i++){
    const u=lerp(l,r,i/count),x=X(u)
    let bias=(.051*(i%2)+.011*sin(i*4))*open*(1-fold)
    let y=lerp(leaf(x,p),leaf(body?2.68:x,p),open)+.013+rise+bias*(1-open)-.66*drop+.02*stack
    line.push([x+slide*open,y,z+bias*open+(rows===scarf?.008*sin(2.3*i):0),u/1122,v/1402])
   }
   if(prev){
    for(let i=0;i<count;i++)quad(prev[i],prev[i+1],line[i+1],line[i],ivory,14)
    for(let i of [0,count]){
     let a=prev[i],b=line[i],k=i===0?-1:1
     quad(a,b,[b[0]+k*.017,b[1]-.013,b[2]-.01],[a[0]+k*.017,a[1]-.013,a[2]-.01],0xffda91,12)
    }
   }
   prevV=v;prev=line
  }
 }
}
export function inlays(p){
 layer(ridge,p,.027,.141,.263,-2.11,-.645,4)
 layer(temple,p,.043,.194,.354,-1.69,-.38,4)
 layer(houses,p,.086,.241,.391,-1.21,-.31,4)
 layer(span,p,.109,.32,.478,-2.43,1.03,4,2)
 for(let rows of [scarf,girl,lamp])layer(rows,p,.061,.201,.356,-.61,.126,8,rows===girl?2:1)
}
