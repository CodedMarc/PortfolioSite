// Run against a local production build on port 3010. Uses browser tooling supplied by the test environment.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // Mock read-only guestbook data for browser tests; no production submissions.
 await page.route('**/api/guestbook*',r=>r.fulfill({json:{entries:[{id:'1',name:'Local test',message:'A sample note',created_at:'2026-12-30T00:00:00Z'}]}}));
 await page.goto('http://localhost:3010');
 await page.getByRole('button',{name:'Open menu'}).click();
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Story'}).click();
 assert.equal(await page.getByRole('button',{name:'Open menu'}).getAttribute('aria-expanded'),'false');
 await page.getByRole('button',{name:'Open memory: Japan'}).click();
 await page.getByRole('dialog',{name:'Japan'}).waitFor();
 await page.getByRole('button',{name:'Close memory'}).click();
 await page.getByRole('button',{name:'Open the notebook'}).click();
 await page.getByText('A sample note').waitFor();
 assert.equal(await page.getByRole('textbox',{name:'Message'}).count(),0);
 await page.getByRole('button',{name:'Leave a note'}).click();
 await page.getByRole('textbox',{name:'Message'}).waitFor();
 await page.getByRole('button',{name:'Close notebook'}).click();
 await page.getByRole('button',{name:/Pixel Memory Repeat/}).click();
 await page.getByRole('button',{name:'Start game'}).click();
 const dialog=page.getByRole('dialog',{name:'Pixel Memory'});
 const tiles=dialog.locator('button[data-lit]');
 for(let round=1;round<=3;round++){
  const sequence=[];
  for(let i=0;i<round;i++){
   await dialog.locator('button[data-lit="true"]').waitFor({timeout:5000});
   sequence.push(await dialog.locator('button[data-lit="true"]').getAttribute('aria-label'));
   await dialog.locator('button[data-lit="true"]').waitFor({state:'hidden',timeout:5000});
  }
  await dialog.getByText('Your turn',{exact:false}).waitFor();
  // All clicks happen synchronously in a single browser task; verifies stale React state cannot drop input.
  await dialog.evaluate((node,seq)=>{for(const label of seq)node.querySelector('button[aria-label="'+label+'"]').click();},sequence);
  await dialog.getByText('Nice! Next round…').waitFor();
 }
 await page.getByRole('button',{name:'Close game'}).click();
 await page.getByRole('button',{name:/Blackjack Try/}).click();
 await page.getByRole('button',{name:'Deal · $10.00'}).click();
 if(await page.getByRole('button',{name:'Stand',exact:true}).count())await page.getByRole('button',{name:'Stand',exact:true}).click();
 await page.getByRole('button',{name:'Close game'}).click();
 await page.getByRole('button',{name:/Russian Roulette Six/}).click();
 await page.getByRole('button',{name:'Spin · $10.00'}).click();
 await page.getByText(/Safe light\.|Bust\. Lost/).waitFor();
 await page.getByRole('button',{name:'Close game'}).click();
 assert.equal(errors.length,0,errors.join('\n'));
 await page.screenshot({path:'/tmp/codedmarc-mobile.png',fullPage:true});
 const desktop=await browser.newPage({viewport:{width:1440,height:900}});await desktop.goto('http://localhost:3010');await desktop.screenshot({path:'/tmp/codedmarc-desktop.png',fullPage:true});
 await browser.close();console.log('PASS: mobile nav, memory timeline, read-first notebook, three rounds of rapid memory input, blackjack, roulette.');
})().catch(e=>{console.error(e);process.exit(1)});
