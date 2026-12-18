import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']})
const page=await browser.newPage({viewport:{width:+process.env.W||1440,height:+process.env.H||900}})
page.setDefaultTimeout(105000)
page.on('pageerror',console.error)
page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,1800))})
for(const p of process.argv.slice(2)){
 const [t,w,h]=p.split('-')
 if(w)await page.setViewportSize({width:+w,height:+h})
 await page.goto('http://127.0.0.1:5182/?'+(process.env.HQ?'fullquality&':'')+'frame='+t)
 await page.waitForFunction(()=>document.getElementById('loader').style.opacity==='0'||!document.getElementById('error').hidden)
 await page.waitForTimeout(811)
 await page.screenshot({path:'scratch/ui'+p+'.jpg',quality:96})
 console.log(p,await page.locator('canvas').evaluate(c=>[c.width,c.height]))
}
await browser.close()
