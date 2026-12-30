const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/guestbook*',r=>r.fulfill({json:{entries:[{id:'1',name:'Local test',message:'A sample note',created_at:'2026-12-30T00:00:00Z'}]}}));
 await page.route('**/api/poll*',r=>r.fulfill({json:r.request().method()==='POST'?{choice:0,counts:[2,1]}:{choice:null,counts:null}}));
 await page.goto('http://localhost:3010');
 await page.getByRole('button',{name:'Open menu'}).click();
 await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Arcade'}).click();
 await page.getByRole('button',{name:/Would You Rather Two choices/}).click();
 await page.getByRole('button',{name:/One song for the rest of your life/}).click();
 await page.getByText('67%').waitFor();
 await page.getByRole('button',{name:'Close game ×'}).click();
 await page.getByRole('button',{name:/Pixel Memory Repeat/}).click();
 await page.getByRole('button',{name:'Start game'}).click();
 for(let round=1;round<=3;round++){
  await page.getByText("Watch the pattern…",{exact:true}).waitFor();
  const sequence=[];
  for(let i=0;i<round;i++){await page.locator('button[data-lit="true"]').waitFor({timeout:5000});sequence.push(await page.locator('button[data-lit="true"]').getAttribute('aria-label'));await page.locator('button[data-lit="true"]').waitFor({state:'hidden',timeout:5000});}
  await page.getByText('Your turn',{exact:false}).waitFor();
  await page.evaluate(seq=>{for(const label of seq)document.querySelector('button[aria-label="'+label+'"]').dispatchEvent(new PointerEvent('pointerdown',{button:0,bubbles:true,pointerType:'touch'}));},sequence);
  await page.getByText('Nice! Next round…').waitFor();
 }
 await page.getByRole('button',{name:'Close game ×'}).click();
 await page.getByRole('button',{name:/Blackjack Beat/}).click();
 await page.getByRole('button',{name:'Deal $10.00'}).click();
 if(await page.getByRole('button',{name:'Stand',exact:true}).count())await page.getByRole('button',{name:'Stand',exact:true}).click();
 await page.getByRole('button',{name:'Close game ×'}).click();
 await page.getByRole('button',{name:/Roulette Spin the casino/}).click();
 await page.getByRole('button',{name:'Spin $10.00'}).click();
 await page.getByText(/Won \$|Lost \$/).waitFor({timeout:7000});
 await page.getByRole('button',{name:'Close game ×'}).click();
 assert.equal(errors.length,0,errors.join('\n'));
 await browser.close();console.log('PASS: mobile nav, inline voting, three rounds of pointer input, blackjack, animated roulette.');
})().catch(e=>{console.error(e);process.exit(1)});
