const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
const url=pathToFileURL(path.resolve(fs.readdirSync('.').find(n=>n.endsWith('26.html')))).href;
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
  const p=await browser.newPage({viewport:{width:390,height:844},offline:true,hasTouch:true,isMobile:true,acceptDownloads:true});
  const errors=[];
  p.on('pageerror',err=>{errors.push(err.message);console.log(err.stack.slice(0,380))});p.setDefaultTimeout(6800);
  await p.goto(url);
  await p.evaluate(async()=>{await document.fonts.ready;closeLeaf();goHome();stories.forEach((_,i)=>{if(i!==4)markRead(i)});goHome(true)});
  const tap=x=>p.tap('#'+x),key=k=>p.keyboard.press(k);
  await tap('print16');
  assert.equal(await p.locator('#list24 button').count(),5);
  await tap('exit24');
  await p.evaluate(()=>{choose(2);openStory(4,2);part=3;actNext();goHome(true)});
  await tap('print16');assert.equal(await p.locator('#list24 button').count(),6);
  assert.equal(await p.innerText('#list24 button[aria-pressed=true]'),'流觴\n終卷');
  await p.waitForTimeout(130);await p.screenshot({path:'mobile.png'});
  const show=async()=>{
   const data=await p.evaluate(()=>{
    const cv=document.createElement('canvas');cv.width=675;cv.height=900;
    const g=cv.getContext('2d');g.imageSmoothingQuality='high';
    g.drawImage(motion24.still(5),0,0,675,900);return cv.toDataURL().split(',')[1]
   });fs.writeFileSync('look.png',Buffer.from(data,'base64'))
  };
  await show();
  assert.equal(await p.innerText('#size24'),'近觀');
  await tap('play24');await tap('size24');
  assert.equal(await p.innerText('#size24'),'全圖');
  assert(await p.evaluate(()=>ui('paper24').width===960 && ui('paper24').height===640));
  await p.screenshot({path:'detail.png'});
  await tap('paper24');assert.equal(await p.innerText('#size24'),'近觀');
  await tap('play24');
  await tap('size24');
  if(process.argv[2]==='view')return;
  const download=async name=>{
   await p.waitForSelector('#file24',{timeout:120000});
   const [dl]=await Promise.all([p.waitForEvent('download'),tap('file24')]);
   await dl.saveAs(name);console.log('export',fs.statSync(name).size);
  };
  await tap('png24');await download('何所见-流觞.png');await tap('go24');
  await tap('gif24');await tap('go24');await p.waitForSelector('#gif24');await tap('gif24');await download('何所见-流觞.gif');
  const sharp=require('sharp'),m=await sharp('何所见-流觞.gif',{animated:true,limitInputPixels:false}).metadata();
  assert.equal(m.delay.reduce((s,d)=>s+d),12000);assert.equal(m.pages,200);
  const still=await sharp('何所见-流觞.png').metadata();assert.equal(still.width,1800);assert.equal(still.height,2400);
  await sharp('何所见-流觞.gif',{page:175}).png().toFile('gifcheck.png');
  const info=await p.evaluate(async()=>{
   const buf=Uint8Array.from(atob(ui('out24').src.split(',')[1]),c=>c.charCodeAt(0));
   const d=new ImageDecoder({data:buf,type:'image/gif'});await d.tracks.ready;
   const cv=document.createElement('canvas');cv.width=600;cv.height=800;const ctx=cv.getContext('2d',{willReadFrequently:true});
   let hashes=new Set;
   for(let i=0;i<200;i++){
    const r=await d.decode({frameIndex:i});ctx.drawImage(r.image,0,0);r.image.close();
    const pix=ctx.getImageData(0,0,600,800).data;let h=0;
    for(let j=0;j<pix.length;j+=32)h=(h*31+pix[j])|0;hashes.add(h)
   }
   return [d.tracks.selectedTrack.frameCount,hashes.size,d.tracks.selectedTrack.repetitionCount>0]
  });
  assert.deepEqual(info,[200,200,true]);console.log(info);
  await tap('go24');await key('ArrowRight');assert((await p.innerText('#list24 button[aria-pressed=true]')).includes('舊柳'));
  await key('ArrowLeft');
  for(const [width,height] of [[320,568],[844,390],[1360,840]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(100);
   const fits=await p.evaluate(()=>[...document.querySelectorAll('#list24 button')].every(b=>{
    const r=b.getBoundingClientRect();return r.height>0&&r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight&&b.scrollWidth<=b.clientWidth+1
   }));
   assert(fits);console.log(width,height,fits)
  }
  await tap('whole24');await p.waitForSelector('#view23 img');await tap('close23');
  assert(await p.evaluate(()=>{
    const a=motion24.still(5).toDataURL();choose(1);openStory(5,1);part=2;actNext();trail=model(1,0).route.map(([x,y],i)=>({x,y,break:!i}));actNext();finish(1);goHome(true);return a!==motion24.still(5).toDataURL()
  }));
  await p.reload();assert(await p.evaluate(()=>seen.finale&&fullBook()&&saved[1].eye===1));
  assert.equal(errors.length,0);console.log('finale + personalized saved marks + persistence OK')
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,640));process.exitCode=1});
