import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width:1232,height:770}})
const errors=[]
page.setDefaultTimeout(105000)
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,500))})
const URL=process.env.URL||'http://127.0.0.1:5182/'
const btn=id=>page.locator('#'+id)
const click=async id=>{await page.mouse.move(11,11);await btn(id).click();console.log('Clicked',id)}
const wait=ms=>page.waitForTimeout(ms)
const at=async mode=>{await page.waitForSelector('body[data-mode='+mode+']');console.log(mode)}
const shot=tag=>page.screenshot({path:'scratch/test-'+tag+'.jpg',quality:87})
const seek=async t=>{await btn('timeline').evaluate((el,t)=>{el.value=t;el.dispatchEvent(new Event('input'));el.dispatchEvent(new Event('change'))},t);await wait(600)}
try{
 await page.goto(URL)
 await page.waitForFunction(()=>document.getElementById('loader').style.opacity==='0')
 await click('read');assert.ok(await btn('text').isVisible());await click('close')
 await click('audio');assert.ok(await btn('guide').evaluate(g=>g.muted));await click('audio')
 await click('start');await at('story')
 await page.waitForFunction(()=>document.querySelector('#guide').currentTime>1.1)
 await click('toggle');await seek(38);await shot('story')
 assert.match(await btn('sub').textContent(),/afraid/)
 await click('cc');assert.equal(await btn('sub').isVisible(),false);await click('cc')
 await click('wander');await at('free');await wait(2900);await shot('free')
 await page.keyboard.down('w');await wait(640);await page.keyboard.up('w')
 await page.mouse.move(500,400);await page.mouse.down();await page.mouse.move(680,430,{steps:3});await page.mouse.up()
 await click('lantern');await wait(800);await shot('walk')
 await click('resume');await at('story')
 assert.ok(await btn('guide').evaluate(g=>g.paused&&Math.abs(g.currentTime-38)<.13))
 await click('rewind');await wait(460);assert.ok(await btn('guide').evaluate(g=>Math.abs(g.currentTime-33)<.12))
 await seek(76.8);await click('toggle');await at('end');await wait(1150);await shot('end')
 await click('start');await at('story');await click('exit');await at('cover')
 await page.setViewportSize({width:390,height:844});await wait(540)
 await click('explore');await at('free');await wait(7100);await shot('mobile')
 await click('resume');await at('story');await page.waitForFunction(()=>document.querySelector('#guide').currentTime>.1)
 assert.deepEqual(errors,[])
 console.log('All controls passed')
}finally{console.log(errors);await browser.close()}
