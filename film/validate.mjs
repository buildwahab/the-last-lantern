import assert from 'node:assert/strict'
import fs from 'node:fs'
import {view,camera,pose,unfold,duration,lampAt,night} from '../src/direction.js'
import {data,count} from '../src/mesh.js'
import {world} from '../src/world.js'
import {walkable} from '../src/walk.js'
for(const name of ['title.png','end.png','frontispiece.png','washi.png','shade.png','story.mp3','walk.mp3','creek.mp3','story.vtt','showcase.vtt','cinema/index.html','cinema/lantern.jpg']){
 assert.ok(fs.statSync('public/'+name).size>100)
}
const lines=JSON.parse(fs.readFileSync('src/lines.json','utf8'))
assert.equal(lines.length,24)
lines.forEach(({start,end,line},i)=>{
 assert.ok(start>=(lines[i-1]?.end||0)&&end>start&&end<=duration)
 assert.ok(fs.readFileSync('public/story.vtt','utf8').includes(line))
})
let prev=0,high=0
for(let i=0;i<=duration*60;i++){
 const t=i/60,p=unfold(t)
 assert.ok(p>=-1e-8&&p<=1.000001)
 if(t<60)assert.ok(prev<=p+1e-7)
 if(t>66)assert.ok(prev>=p-1e-7)
 prev=p
 assert.ok([...pose(t),...lampAt(t),night(t)].every(Number.isFinite))
 view(16/9,t)
 assert.ok(camera.matrixWorld.elements.every(Number.isFinite))
 if(i%60!==0)continue
 world(p,t)
 high=Math.max(high,count)
 assert.ok(count>500&&count*4<=data.length&&count%3===0)
 for(let k=0;k<count*4;k+=4)assert.ok(Number.isFinite(data[k]+data[k+1]+data[k+2]))
}
assert.equal(Math.abs(prev)<1e-7,true)
for(let x=-1.08;x<=3.1;x+=.01)assert.ok(walkable(x,1.784))
assert.ok(!walkable(.84,1))
assert.ok(!walkable(2.64,.33))
function frame(t){
 world(unfold(t),t)
 return Buffer.from(new Uint8Array(data.buffer,0,count*16))
}
const closed=frame(0),open=frame(5.6),full=frame(37.5)
frame(51)
assert.ok(frame(37.5).equals(full))
assert.ok(frame(5.6).equals(open))
assert.ok(frame(0).equals(closed))
console.log('Passed 4,681 camera samples, 79 mesh checks, captions, bridge traversal and reversible seeking. Peak sampled triangles:',high/3)

// The interactive and offline paths arrange the same triangles differently.
// Ensure the static part is safe to leave on the GPU from one frame to the next.
const mesh=await import('../src/mesh.js')
const scene=await import('../src/world.js')
function batch(t){
 const p=unfold(t)
 world(p,t)
 const filmCount=count
 world(p,t,t,false,true)
 assert.equal(count,filmCount)
 assert.ok(scene.settled<=count)
 const result=Buffer.from(new Uint8Array(data.buffer,0,scene.settled*16))
 return result
}
const winter=batch(32)
assert.ok(winter.length>0)
assert.ok(batch(40).equals(winter))
assert.equal(batch(3.21).length,0)
let ink=0
for(let i=3;i<count*4;i+=4){
 const word=mesh.packed[i]
 if((word>>>24)===14)ink++
}
assert.ok(ink>1200)
assert.ok(batch(58).equals(winter))
assert.equal(batch(77).length,0)
console.log('Both rendering paths agree on vertex counts. Tested printed inlays and stationary folds.')
