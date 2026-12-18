import {view,camera,unfold,lampAt,night} from '../src/direction.js'
import {world} from '../src/world.js'
import {data,count} from '../src/mesh.js'
import {once} from 'node:events'
const [start=0,end=4680,step=1]=process.argv.slice(2).map(Number)
for(let i=start;i<end;i+=step){
 const t=i/60,p=unfold(t)
 const d=view(16/9,t)
 world(p,t)
 if(count>data.length/4)throw Error('Too much geometry')
 const head=new Float32Array([count,t,p,d,540/Math.tan(camera.fov*Math.PI/360),...camera.matrixWorld.elements,...lampAt(t),night(t)])
 process.stdout.write(Buffer.from(head.buffer))
 if(!process.stdout.write(Buffer.from(data.buffer.slice(0,count*16))))await once(process.stdout,'drain')
}
