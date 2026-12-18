const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),sharp=require('sharp'),{chromium}=require('playwright'),{pathToFileURL}=require('url');
const W=1800,H=2400,N=150,D=40,name='何所见-旧柳-无损动图.webp';
const num=(n,k=3)=>{const b=Buffer.alloc(k);b.writeUIntLE(n,0,k);return b};
const chunk=(id,d)=>Buffer.concat([Buffer.from(id),num(d.length,4),d,Buffer.alloc(d.length%2)]);
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await browser.newPage({offline:true});
 await p.goto(pathToFileURL(path.resolve('..',fs.readdirSync('..').find(n=>n.endsWith('27.html')))).href);
 await p.evaluate(async({W,H,N})=>{
  await document.fonts.ready;
  const r=motion24.print(0,2),newCanvas=()=>{let c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d',{willReadFrequently:true})};
  const g=newCanvas(),diff=newCanvas(),sigs=[];
  const hash=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).join('.');
  let prev;
  window.renderFrame=async i=>{
   r.paint(g,i/N);
   const im=g.getImageData(0,0,W,H),pix=new Uint32Array(im.data.buffer);
   sigs.push(await hash(im.data));
   if(!i){prev=pix;return [0,0,W,H,g.canvas.toDataURL().split(',')[1]]}
   let x0=W,y0=H,x1=0,y1=0;
   for(let y=0,j=0;y<H;y++)for(let x=0;x<W;x++,j++){
    if(prev[j]===pix[j]){pix[j]=0;continue}
    prev[j]=pix[j];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;y1=y
   }
   x0&=~1;y0&=~1;
   diff.canvas.width=x1+1-x0;diff.canvas.height=y1+1-y0;diff.putImageData(im,-x0,-y0);
   return [x0,y0,diff.canvas.width,diff.canvas.height,diff.canvas.toDataURL().split(',')[1]]
  };
  window.checkFrames=async b64=>{
   const data=Uint8Array.from(atob(b64),c=>c.charCodeAt(0));
   const d=new ImageDecoder({data,type:'image/webp'});await d.tracks.ready;
   const track=d.tracks.selectedTrack;
   for(let i=0;i<N;i++){
    const {image}=await d.decode({frameIndex:i});g.drawImage(image,0,0);image.close();
    if(sigs[i]!==await hash(g.getImageData(0,0,W,H).data))throw Error('pixel mismatch '+i)
   }
   return [track.frameCount,track.repetitionCount>0,new Set(sigs).size]
  }
 },{W,H,N});
 const chunks=[Buffer.from('WEBP'),chunk('VP8X',Buffer.concat([num(18,4),num(W-1),num(H-1)])),chunk('ANIM',Buffer.alloc(6))];
 for(let i=0;i<N;i++){
  const [x,y,w,h,s]=await p.evaluate(i=>window.renderFrame(i),i);
  const frame=await sharp(Buffer.from(s,'base64')).webp({lossless:true,effort:2}).toBuffer();
  const pos=frame.indexOf('VP8L',12);assert(pos>=12);
  const size=frame.readUInt32LE(pos+4);
  chunks.push(chunk('ANMF',Buffer.concat([num(x/2),num(y/2),num(w-1),num(h-1),num(D),num(i?0:2,1),frame.subarray(pos,pos+8+size+(size%2))])));
  if(i%30===0)console.log(i,w,h)
 }
 const payload=Buffer.concat(chunks),data=Buffer.concat([Buffer.from('RIFF'),num(payload.length,4),payload]);
 fs.writeFileSync(name,data);
 const m=await sharp(data,{animated:true,limitInputPixels:false}).metadata();
 assert.equal(m.pages,N);assert.equal(m.width,W);assert.equal(m.pageHeight,H);assert.equal(m.delay.reduce((a,b)=>a+b),6000);
 console.log(name,data.length,await p.evaluate(x=>window.checkFrames(x),data.toString('base64')))
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,550));process.exitCode=1})
