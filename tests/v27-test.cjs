const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),sharp=require('sharp'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},offline:true,hasTouch:true,isMobile:true,acceptDownloads:true});
 const errors=[];p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 p.setDefaultTimeout(12000);
 async function load(folder){
 const html=fs.readdirSync(folder).find(n=>n.endsWith('html'));
 await p.goto(pathToFileURL(path.resolve(folder,html)).href);
 return await p.evaluate(async()=>{
 await document.fonts.ready;closeLeaf();goHome();stories.forEach((_,i)=>markRead(i));goHome(true);
 const sums=[];
 function hash(cv){
 const a=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data;
 let h=2166136261;for(let i=0;i<a.length;i++)h=Math.imul(h^a[i],16777619);return h>>>0
 }
 for(let i=0;i<6;i++){
  sums.push(hash(motion24.still(i)));
  if(!i)continue;
  const r=motion24.print(i,2/3),cv=document.createElement('canvas');cv.width=r.w;cv.height=r.h;
  for(const t of [.14,.63]){r.paint(cv.getContext('2d'),t);sums.push(hash(cv))}
 }
 return sums
 })
 }
 const original=await load('../v26'),updated=await load('.');
 assert.deepEqual(updated,original);console.log('All stills and the other five animations match v26');
 await p.tap('#print16');await p.locator('#list24 button').first().tap();
 assert((await p.innerText('#list24 button[aria-pressed=true]')).includes('舊柳'));
 const result=await p.evaluate(()=>{
  const r=motion24.print(0,1),a=document.createElement('canvas');a.width=r.w;a.height=r.h;
  const g=a.getContext('2d'),native=g.drawImage.bind(g);let frame=0,idx=0;
  const tracks=[];
  g.drawImage=(...args)=>{
   if(args.length===9&&idx<360){(tracks[idx]??=[]).push(args[5]+args[7]/2);idx++}
   native(...args)
  };
  for(frame=0;frame<60;frame++){idx=0;r.paint(g,frame/60)}
  return [Math.min(...tracks.flat()),Math.max(...tracks.flat()),Math.max(...tracks.map(a=>Math.max(...a)-Math.min(...a)))]
 });
 console.log('x bounds and largest swing',result);
 await p.tap('#gif24');await p.waitForSelector('#file24',{timeout:45000});
 const [d]=await Promise.all([p.waitForEvent('download'),p.tap('#file24')]);await d.saveAs('何所见-风动旧柳.gif');
 const name='何所见-风动旧柳.gif',m=await sharp(name,{animated:true}).metadata();
 assert.equal(m.pages,60);assert.equal(m.delay.reduce((s,v)=>s+v),6000);
 const frames=await Promise.all([0,15,30,45].map(async(page,i)=>({input:await sharp(name,{page}).extract({left:0,top:90,width:600,height:415}).resize(480).png().toBuffer(),left:i%2*482,top:Math.floor(i/2)*334})));
 await sharp({create:{width:962,height:666,channels:3,background:'#ccc'}}).composite(frames).png().toFile('verify.png');
 console.log('60 frames, 6s loop',fs.statSync(name).size);assert.equal(errors.length,0)
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})
