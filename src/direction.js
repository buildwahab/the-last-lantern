import {sin,cos,PI,H,S,lerp,clamp,mix} from './mesh.js'
import {PerspectiveCamera} from 'three'
export const duration=78
export const camera=new PerspectiveCamera(42,1,.021,100)
export function unfold(t){
 return (.15*S(1.1,3.04,t)+.85*S(2.32,9.41,t))*(1-.85*S(67.1,73.26,t)-.15*S(72.68,74.83,t))
}
export const night=t=>S(8.94,12.61,t)*(1-S(51.3,57.85,t))
export const trainAt=t=>-.64-3.42*S(7.46,14.07,t)+5.08*S(54.1,60.41,t)
export function path(t){
 const back=S(49.76,58.35,t),walk=S(23.51,31.36,t)-back
 const along=Math.min(1,walk/.637),bend=S(.582,1,walk)
 const x=2.077-2.765*along-.954*bend
 const z=1.784-2.18*S(.615,1,walk)
 const y=.336+.451*Math.max(0,1-((x-.86)/1.387)**2)
 const moving=(S(23.52,24.6,t)-S(30.31,31.32,t)+S(49.72,50.85,t)-S(57.25,58.35,t))
 const facing=-.62-.58*S(12,16,t)-1.56*S(.51,.82,walk)+1.97*S(29.22,31.81,t)
 const yaw=lerp(facing,.81-.53*bend,S(48.68,50.66,t))
 return {x,y,z,yaw,moving,step:walk*33.1}
}
export function lampAt(t){
 const {x,y,z,yaw}=path(t)
 const q=S(45.1,47.11,t),holding=S(48,50,t)
 const reach=.255+holding*.04
 const a=[-2.07,.663+.052*sin(3.51*t)*S(33,37,t)*(1-S(41,44,t)),-.506]
 return mix(a,[x+reach*sin(yaw)-(.118+.071*S(55,60,t))*cos(yaw),y+.317+.023*sin(t*3.14)-.043*S(57,60,t),z+reach*cos(yaw)+(.118+.071*S(55,60,t))*sin(yaw)],q)
}
// Keys specify (time, target xyz, heading, elevation, distance, vertical FOV).
// Hermite tangents are limited at reversals to keep the dolly outside the roofs.
const keys=[
 [0,0,-.04,0,0,1.297,25.44,30],
 [2,0,.11,0,-.025,1.234,24.86,30],
 [4.75,0,1.64,.02,-.263,.702,19.87,41],
 [8.59,.07,1.915,.53,.108,.47,15.7,44],
 [11.36,.58,1.58,1.12,.215,.344,11.86,43],
 [14.34,-2.38,.932,3.34,.12,.222,6.74,42],
 [16.14,-3.07,.92,3.46,-.28,.19,5.82,42],
 [18.95,-1.26,1.319,1.38,-.354,.359,6.87,41],
 [21.81,-.614,1.024,-.52,-.292,.283,5.15,40],
 [24.35,1.81,.981,1.775,-.28,.211,4.24,40],
 [26.15,.91,1.11,1.78,.07,.164,3.48,39],
 [28.27,-.64,.85,1.51,.4,.381,2.94,41],
 [31.46,-1.815,.815,-.39,.392,.312,2.92,38],
 [35.5,-1.862,.758,-.413,.045,.199,2.29,36],
 [38.95,-1.936,.766,-.402,-.18,.178,2.036,34],
 [43.6,-1.822,.827,-.364,-.338,.108,1.91,34],
 [46.77,-1.792,.708,-.39,-.2,.259,2.071,35],
 [49.59,-1.695,.757,-.397,.249,.172,2.41,37],
 [52.54,-.92,.826,.859,.439,.497,3.64,40],
 [55.09,.451,1.012,1.59,.19,.439,6.89,42],
 [57.46,1.359,1.193,1.846,-.326,.328,9.585,42],
 [59.53,2.281,.989,1.85,-.277,.461,5.071,39],
 [60.32,2.4,1.105,1.828,-.263,.563,2.63,44],
 [60.95,2.444,.901,1.807,-.198,.128,1.548,51],
 [65.75,2.396,.934,1.799,.132,.079,1.486,48],
 [66.43,2.3,1.097,1.81,.006,.48,2.67,44],
 [67.18,1.948,1.131,1.63,.093,.588,5.39,41],
 [69.47,0,1.98,.411,.284,.502,17.38,42],
 [72.63,0,.72,.1,.146,1.081,22.7,34],
 [75.6,0,0,0,0,1.281,25.38,30],
 [78,0,-.04,0,0,1.297,25.44,30]]
export function pose(t){
 const i=Math.min(keys.length-2,Math.max(0,keys.findLastIndex(k=>t>=k[0])))
 const a=keys[Math.max(0,i-1)],b=keys[i],c=keys[i+1],d=keys[Math.min(i+2,keys.length-1)]
 const u=clamp((t-b[0])/(c[0]-b[0]))
 return b.slice(1).map((v,j)=>{
  const k=j+1,f=c[k]-v
  const m=(v-a[k])*f<=0?0:(c[k]-a[k])*(c[0]-b[0])/(c[0]-a[0])
  const n=(d[k]-c[k])*f<=0?0:(d[k]-b[k])*(c[0]-b[0])/(d[0]-b[0])
  return v+f*u*u*(3-2*u)+u*(1-u)*(m*(1-u)-n*u)
 })
}
export function view(aspect,t,override){
 const [x,y,z,a,b,d,fov]=override||pose(t)
 camera.aspect=aspect
 camera.fov=fov
 const fit=Math.min(1,aspect/(1.394+.147*(1-unfold(t))))**(1-(.5+.19*S(.52,.92,aspect))*S(10,14,t)*(1-S(66,70,t)))
 camera.zoom=lerp(fit,1,override?.[7]??0)
 camera.position.set(x+d*sin(a)*cos(b),y+d*sin(b),z+d*cos(a)*cos(b))
 camera.lookAt(x,y,z)
 camera.updateMatrixWorld();camera.updateProjectionMatrix()
 return d
}
