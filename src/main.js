import './styles.css'
import {init} from './render.js'
import {Walker} from './walk.js'
import {pose,night,camera,duration,view} from './direction.js'
import {S,clamp,mix} from './mesh.js'
import {Vector3} from 'three'
import script from './lines.json'
import {leaf} from './book.js'
const $=s=>document.querySelector(s)
const body=document.body,guide=$('#guide'),music=$('#music'),water=$('#water'),timeline=$('#timeline')
let fromStory=false,restart=false
let display='cover',t=0,muted=false,captions=true,cease=0,started=0,recover=0,returnPaused=false,lit=true,warm=1
let last=0,rendered=-10,ambient=0,scrub=false,prior=-1,foldFrom=0,paused=false,override=null,beginPose,exitPose
const canvas=$('canvas'),walker=new Walker(canvas,$('#joystick'),()=>display==='free')
const now=()=>performance.now()/1000
const format=t=>Math.floor(t/60)+':'+String(Math.floor(t)%60).padStart(2,'0')
const groups=[[0,2],[2,4],[4,6],[6,8],[8,9],[9,11],[11,14],[14,17],[17,18],[18,20],[20,22],[22,24]]
const dialog=$('#text')
for(const [lo,hi] of groups){
 let el=document.createElement('p')
 el.textContent=script.slice(lo,hi).map(({line},i)=>{
  if([9,11,13,18,21].includes(i+lo))return '“'+line+'”'
  return line
 }).join(' ')
 $('#prose').append(el)
}
$('#read').onclick=()=>{dialog.showModal();dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
function mode(m){
 rendered=-10
 body.dataset.mode=display=m
 body.classList.remove('quiet')
 body.classList.toggle('speaking',m==='free'||(m==='story'&&!paused))
 if(m==='cover'||m==='end')$('#start span').textContent=m==='cover'?'Bring Story to Life':'Read Again'
 if(m!=='free'){music.pause();water.pause()}
 if(m!=='story')guide.pause()
 wake()
}
function wake(){
 body.classList.remove('quiet');clearTimeout(cease)
 if(display==='story'&&!paused&&!scrub)cease=setTimeout(()=>body.classList.add('quiet'),3100)
}
for(let e of ['pointermove','pointerdown','keydown','focusin'])window.addEventListener(e,wake)
function audio(){
 for(let a of [guide,music,water])a.muted=muted
 $('#audio').setAttribute('aria-pressed',!muted)
 $('#audio span:last-child').textContent=muted?'Sound off':'Sound on'
}
$('#audio').onclick=()=>{muted=!muted;audio()}
function pause(state){
 paused=state
 if(state)guide.pause()
 else guide.play().catch(()=>{if(display==='story'&&!scrub)pause(true)})
 $('#toggle use').setAttribute('href',state?'#play':'#pause')
 $('#toggle').setAttribute('aria-label',$('#toggle').title=state?'Play':'Pause')
 body.classList.toggle('speaking',!state)
 wake()
}
function play(from=0){
 t=from
 guide.currentTime=from
 mode('story')
 pause(false)
}
function finish(){
 if(display!=='story')return
 t=duration
 mode('end')
}
guide.addEventListener('ended',finish)
$('#toggle').onclick=()=>pause(!paused)
$('#rewind').onclick=()=>{guide.currentTime=Math.max(0,guide.currentTime-5);wake()}
$('#cc').onclick=()=>{
 captions=!captions
 $('#cc').setAttribute('aria-pressed',captions)
 $('#sub').hidden=!captions
}
function showText(t){
 const line=script.find(k=>k.start<=t&&k.end>t)?.line||''
 if($('#sub span').textContent!==line)$('#sub span').textContent=line
 $('#elapsed').textContent=format(t)
 if(!scrub)timeline.value=t
 timeline.style.setProperty('--seek',t*100/duration+'%')
}
timeline.onpointerdown=e=>{timeline.setPointerCapture(e.pointerId);scrub=true;guide.pause();wake()}
timeline.oninput=()=>{t=+timeline.value;guide.currentTime=t;showText(t);wake()}
function released(){
 if(!scrub){if(t>=duration)finish();return}
 scrub=false
 if(t>=duration)finish()
 else if(display==='story')pause(paused)
}
timeline.onpointerup=timeline.onpointercancel=timeline.onchange=released
function free(){
 fromStory=display==='story'
 recover=fromStory?t:0;returnPaused=fromStory&&paused
 beginPose=pose(t)
 foldFrom=t
 override=null
 walker.reset()
 lit=!fromStory||night(t)<.52
 warm=lit?1:0
 $('#lantern span').textContent=lit?'Dim village':'Light village'
 $('#resume span').textContent=fromStory?'Resume story':'Start story'
 $('#hint').textContent=matchMedia('(pointer:coarse)').matches||innerWidth<850?'Drag to look around · Use the circle to walk':'Drag to look around · Walk with WASD or the arrow keys'
 $('#hint').style.opacity=0
 started=now()
 mode('free')
 music.volume=.69;water.volume=.14
 music.play().catch(()=>{});water.play().catch(()=>{})
}
function resume(){
 if(!fromStory){home(true);return}
 const target=pose(recover)
 exitPose=override||walker.pose()
 exitPose[3]=target[3]+Math.atan2(Math.sin(exitPose[3]-target[3]),Math.cos(exitPose[3]-target[3]))
 started=now()
 mode('return')
}
function home(autoplay=false){
 restart=autoplay===true
 if(display==='cover')return
 if(display==='end'){t=0;mode('cover');return}
 foldFrom=t;exitPose=override||pose(t);started=now()
 mode('fold')
}
$('#start').onclick=()=>play()
$('#home').onclick=$('#exit').onclick=home
$('#explore').onclick=$('#wander').onclick=free
$('#resume').onclick=resume
$('#lantern').onclick=()=>{lit=!lit;$('#lantern span').textContent=lit?'Dim village':'Light village'}
$('#fullscreen').onclick=async()=>{
 try{
  if(!document.fullscreenElement)await document.documentElement.requestFullscreen()
  else await document.exitFullscreen()
 }catch(e){$('#fullscreen').hidden=true}
}
if(!document.fullscreenEnabled)$('#fullscreen').style.display='none'
document.addEventListener('fullscreenchange',()=>{
 const full=Boolean(document.fullscreenElement)
 $('#fullscreen').setAttribute('aria-label',$('#fullscreen').title=full?'Exit full screen':'Full screen')
 $('#fullscreen use').setAttribute('href',full?'#exitfull':'#full')
})
window.addEventListener('keydown',e=>{
 if(dialog.open)return
 if(e.code==='Escape'){if(display==='free'&&fromStory)resume();else home()}
 if(display==='story'&&e.target!==timeline){
  if(e.code==='Space'&&!e.target.matches('button:focus-visible')){e.preventDefault();pause(!paused)}
  if(['ArrowLeft','ArrowRight'].includes(e.code))guide.currentTime=Math.max(0,Math.min(duration,guide.currentTime+(e.code==='ArrowLeft'?-5:5)))
 }
})
document.addEventListener('visibilitychange',()=>{
 if(display==='story'&&document.hidden)pause(true)
 if(display==='free')for(const a of [music,water])document.hidden?a.pause():a.play().catch(()=>{})
})
function button(){
 view(innerWidth/innerHeight,0)
 const a=new Vector3(-4.2,leaf(-4.2,0),3.225).project(camera)
 const b=new Vector3(-4.2,leaf(-4.2,0),3.028).project(camera)
 $('#start').style.setProperty('--end-y',(1-b.y)*50+'%')
 $('#start').style.setProperty('--x',(a.x+1)*50+'%')
 $('#start').style.setProperty('--y',(1-a.y)*50+'%')
}
function scene(seconds,dt){
 const elapsed=seconds-started
 override=null
 if(display==='story'){
  t=scrub?+timeline.value:Math.min(duration,guide.currentTime)
  showText(t)
  if(t>=77.988&&!scrub)finish()
 }else if(display==='free'){
  const end=foldFrom>67,book=foldFrom<9.5||end,target=end?69.36:10.5,travel=book?Math.abs(target-foldFrom)/2.53:0
  if(elapsed<travel){
   t=foldFrom+(target-foldFrom)*elapsed/travel
  }else{
   const v=S(0,2.33,elapsed-travel)
   t=book?(end?9.7:target):foldFrom
   if(v>.82)walker.update(dt)
   const cam=book?pose(target):beginPose
   override=mix(cam,walker.pose(),v)
   override[7]=v
   override[1]+=Math.sin(v*Math.PI)**2*(book?.48:1.07)
   $('#hint').style.opacity=String(S(.79,1,v)*(1-S(6.6,7.5,elapsed-travel)))
  }
  warm+=((lit?1:0)-warm)*(1-Math.exp(-2*dt))
  water.volume=.12+.73*clamp(1-Math.hypot(walker.x+.85,walker.z+1.44)/4)
 }else if(display==='return'){
  const q=S(0,1.62,elapsed)
  override=mix(exitPose.slice(0,7),pose(recover),q)
  override[1]+=Math.sin(q*Math.PI)**2*1.42
  override[7]=1-q
  if(q===1){override=null;play(recover);if(returnPaused)pause(true)}
 }else if(display==='fold'){
  let u=S(0,1.07,elapsed)
  t=Math.min(foldFrom,9.45)*(1-S(1,2.84,elapsed))
  if(u<1){override=mix(exitPose.slice(0,7),pose(t),u);override[7]=(exitPose[7]||0)*(1-u)}
  if(elapsed>2.84){t=0;if(restart)play();else mode('cover')}
 }
}
async function boot(){
 const {draw,ready,slow}=await init(canvas)
 const inspect=import.meta.env.DEV&&new URLSearchParams(location.search).get('frame')
 button()
 const resize=()=>{button();rendered=-10}
 window.addEventListener('resize',resize)
 function tick(){
  const seconds=now(),dt=Math.min(.1,seconds-last)
  last=seconds
  if(display==='free')ambient+=dt
  else if(display!=='story')ambient=0
  scene(seconds,dt)
  const still=['cover','end'].includes(display)||(paused&&display==='story'&&!scrub)
  if((prior!==t||!still||rendered<0)&&ready()){
   const light=display==='free'&&t>4&&t<73?warm:null
   draw(t,display==='free'?ambient+foldFrom:t,override,still,light)
   prior=t;rendered=seconds
  }
  requestAnimationFrame(tick)
 }
 if(inspect){
  const frame=+inspect
  if(frame>0){mode(frame===78?'end':'story');showText(frame)}
  draw(frame,frame,null,true)
 }else tick()
 $('#loader').style.opacity=0
}
boot().catch(e=>{console.error(e);$('#loader').hidden=true;$('#loader').style.display='none';$('#error').hidden=false})
