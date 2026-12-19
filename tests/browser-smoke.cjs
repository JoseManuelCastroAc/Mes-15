const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const BASE=(process.env.BASE_URL||'http://127.0.0.1:8000').replace(/\/$/,'');
fs.mkdirSync('test-screens',{recursive:true});
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--autoplay-policy=no-user-gesture-required']});
 for(const [w,h] of [[390,844],[1440,900],[320,568]]){
  const page=await browser.newPage({viewport:{width:w,height:h},reducedMotion:'no-preference',deviceScaleFactor:1});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const ss=async n=>{await page.screenshot({path:'test-screens/'+w+'-'+n+'.png',fullPage:true});assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+w+' '+n)};
  await page.goto(BASE+'/');await page.waitForTimeout(750);await ss('01-intro');await page.locator('#heart-button').click();await page.waitForTimeout(900);await ss('02-box');
  await page.locator('#box-button').click();await page.waitForTimeout(1250);await ss('03-opening');await page.waitForTimeout(1760);await ss('04-device');
  await page.locator('#device-button').click();await page.waitForTimeout(1550);await ss('05-collection');assert.equal(await page.locator('.song-card').count(),6);
  await page.locator('[data-song=bellissimissima]').click();await page.waitForTimeout(1100);await ss('06-letter');
  await page.locator('#listen-button').click();await page.waitForFunction(()=>document.querySelector('#audio').readyState>=1);await page.waitForTimeout(600);
  await page.evaluate(()=>document.querySelector('#audio').pause());await page.evaluate(()=>{document.querySelector('#audio').currentTime=74});await page.waitForTimeout(1000);
  assert.equal(await page.evaluate(()=>GiftPlayerTest.getState().rendered),26);assert.match(await page.locator('#current-es').innerText(),/mis padres/);await ss('07-player');
  for(const [t,i] of [[1,0],[42,18],[75,26],[98,36],[155,49]]){await page.evaluate(t=>{document.querySelector('#audio').currentTime=t},t);await page.waitForTimeout(120);assert.equal(await page.evaluate(()=>GiftPlayerTest.getState().rendered),i);}
  await page.locator('#lyrics-toggle').click();await ss('08-full');assert.equal(await page.locator('.lyric-line').count(),50);
  await page.locator('.lyric-line').nth(18).click();await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>GiftPlayerTest.getState().rendered),18);
  await page.locator('#letter-again').click();await page.waitForTimeout(1100);assert.equal(await page.locator('#audio').evaluate(a=>a.paused),true);
  await page.locator('#letter [data-action=collection]').click();await page.waitForTimeout(1100);await page.locator('[data-song=il-filo-rosso]').click();await page.waitForTimeout(1100);await page.locator('#listen-button').click();await page.waitForTimeout(800);
  await page.waitForFunction(()=>document.querySelector('#audio').readyState>=1);
  assert.equal(await page.evaluate(()=>GiftPlayerTest.getState().activeSong),'il-filo-rosso');
  assert.equal(await page.locator('input[type=file]').count(),0);
  assert.equal(await page.locator('#manual-controls').isVisible(),false);
  await page.evaluate(()=>{const a=document.querySelector('#audio');a.pause();a.currentTime=SONGS[3].lyrics[20].start+.05});
  await page.waitForTimeout(300);assert.equal(await page.evaluate(()=>GiftPlayerTest.getState().rendered),20);await ss('09-filo-player');
  // Each included audio reaches loadedmetadata and each scene is reachable.
  const tracks=await page.evaluate(()=>SONGS.map(s=>({id:s.id,audio:s.audio,starts:s.scenes.map((x,i)=>s.lyrics[i?s.scenes[i-1].through:0].start+.05),duration:s.expectedDuration})));
  for(const track of tracks){
   await page.locator('#player .topbar [data-action=collection]').click();await page.waitForTimeout(500);
   await page.locator('[data-song="'+track.id+'"]').click();await page.waitForTimeout(500);await page.locator('#listen-button').click();
   await page.waitForFunction(()=>document.querySelector('#audio').readyState>=1);
   await page.evaluate(()=>document.querySelector('#audio').pause());
   assert(Math.abs(await page.locator('#audio').evaluate(a=>a.duration)-track.duration)<.5);
   for(const [i,t] of track.starts.entries()){
    await page.evaluate(t=>{document.querySelector('#audio').currentTime=t},t);await page.waitForTimeout(120);
    assert.equal(await page.evaluate(()=>GiftPlayerTest.getState().sceneIndex),i);
   }
  }
  // verify all visual assets, not just those loaded by covers
  const paths=await page.evaluate(()=>SONGS.flatMap(s=>s.scenes.map(x=>s.imageBase+x.image)));
  for(const p of paths) assert((await page.request.get(BASE+'/'+p)).ok(),p);
  await page.goto(BASE+'/calibrar.html');await page.waitForTimeout(350);assert.equal(await page.locator('#rows tr').count(),50);await page.selectOption('#choose','eri-solo-da-incontrare');assert.equal(await page.locator('#rows tr').count(),41);await ss('10-calibration');assert.deepEqual(errors,[]);
  console.log('PASS',w,h,'flow, all audio files, lyrics, seeks, assets, calibrator, no overflow');
  await page.close();
 }
 await browser.close()
})().catch(e=>{console.error(e);process.exit(1)});
