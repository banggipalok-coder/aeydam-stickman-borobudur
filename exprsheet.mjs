import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root=path.resolve('web');
const srv=http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(p)){s.writeHead(404);return s.end();} s.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':p.endsWith('.jpg')?'image/jpeg':p.endsWith('.glb')?'model/gltf-binary':'text/html'}); fs.createReadStream(p).pipe(s);}).listen(0);
await new Promise(r=>srv.on('listening',r));
const b=await chromium.launch({executablePath:'/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg=await b.newPage({viewport:{width:540,height:960}});
await pg.goto(`http://localhost:${srv.address().port}/index.html?w=540`,{waitUntil:'commit',timeout:120000});
await pg.waitForFunction(()=>window.ready,null,{timeout:120000});
const out=await pg.evaluate(async()=>{
 const T=await import('./toon.js');
 const exprs=[['calm','SANTAI'],['shock','KAGET'],['annoyed','KESAL'],['angry','MARAH'],['sad','SEDIH'],['laugh','TERTAWA'],['suspicious','CURIGA'],['dizzy','PUSING'],['smug','SOMBONG'],['tired','LELAH']];
 const cast=[['hero','civA','#1f7a6d','HERO'],['pekerja','workA','#b8642f','PEKERJA'],['warga','civB','#d8a33b','WARGA'],['raffles','civC','#24365e','RAFFLES']];
 const res={};
 for(const [file,role,color,name] of cast){
  const c=document.createElement('canvas'); c.width=1600;c.height=1420; const g=c.getContext('2d');
  const grad=g.createLinearGradient(0,0,0,1420); grad.addColorStop(0,'#bcd6f2');grad.addColorStop(1,'#a9c47e');
  g.fillStyle=grad;g.fillRect(0,0,1600,1420);
  exprs.forEach(([expr,label],i)=>{
   const col=i%5,row=(i/5)|0;
   g.save(); g.translate(8+col*318,6+row*648); g.scale(0.52,0.52);
   const p=new T.Pen(g);
   T.stickmanFront(p,{role,color,expr,L:expr==='shock'?'cheek':'hang',R:expr==='smug'?'thumb':expr==='shock'?'cheek':'point',gest:1,hat:role==='civC',capStyle:role==='civC'?'forward':undefined,hatColor:'#24365e',seed:i+2,headTilt:(i%3-1)*5,tilt:(i%2?2:-2)});
   g.restore();
   g.fillStyle='#171316';g.font='bold 34px Arial';g.textAlign='center';g.fillText(label,166+col*318,618+row*648);
  });
  g.font='bold 52px Arial';g.fillText('EKSPRESI '+name,800,1392);
  res[file]=c.toDataURL('image/png');
 }
 return res;
});
fs.mkdirSync('../karakter/ekspresi',{recursive:true});
for(const [k,v] of Object.entries(out)) fs.writeFileSync(`../karakter/ekspresi/${k}.png`,Buffer.from(v.split(',')[1],'base64'));
console.log(Object.keys(out).join(' ')); await b.close(); srv.close();
