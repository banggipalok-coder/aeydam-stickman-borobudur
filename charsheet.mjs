import { chromium } from 'playwright-core'; import http from 'http'; import fs from 'fs'; import path from 'path';
const root = path.resolve('web');
const srv = http.createServer((q,s)=>{const p=path.join(root,decodeURIComponent(q.url.split('?')[0])); if(!fs.existsSync(p)){s.writeHead(404);return s.end();} s.writeHead(200,{'Content-Type':p.endsWith('.js')?'text/javascript':'text/html'}); fs.createReadStream(p).pipe(s);}).listen(0);
await new Promise(r=>srv.on('listening',r));
const b = await chromium.launch({executablePath:'/home/hatch/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const pg = await b.newPage({viewport:{width:1600,height:900}});
await pg.goto(`http://localhost:${srv.address().port}/index.html?w=540`,{waitUntil:'commit',timeout:120000});
await pg.waitForFunction(()=>window.ready,null,{timeout:120000});
const data = await pg.evaluate(async () => {
  const T = await import('./toon.js');
  const c = document.createElement('canvas'); c.width=1600; c.height=900; const g=c.getContext('2d');
  const grad=g.createLinearGradient(0,0,0,900); grad.addColorStop(0,'#a8c8ec'); grad.addColorStop(0.75,'#d8e8c8'); grad.addColorStop(1,'#8aa860');
  g.fillStyle=grad; g.fillRect(0,0,1600,900);
  g.fillStyle='rgba(30,40,25,0.35)'; g.fillRect(0,790,1600,110);
  const cast=[['civA','#1f7a6d','grin','point','wave',0],['workA','#b8642f','stern','lift','lift',1],['civB','#d8a33b','grin','wave','hang',0],['civC','#24365e','stern','point','hip',0]];
  const names=['HERO','PEKERJA','WARGA','RAFFLES'];
  cast.forEach(([role,color,expr,L,R,carry],i)=>{
    g.save(); g.translate(60+i*390,30); g.scale(0.52,0.52);
    const p=new T.Pen(g); T.stickmanFront(p,{role,color,expr,L,R,carry:!!carry,carryTilt:3,gest:1,hat:role==='civC',capStyle:role==='civC'?'forward':undefined,hatColor:'#24365e',seed:i});
    g.restore();
    g.fillStyle='#171316'; g.font='bold 44px Arial'; g.textAlign='center'; g.fillText(names[i],255+i*390,860);
  });
  return c.toDataURL('image/jpeg',0.94);
});
fs.writeFileSync('../character-sheet.jpg', Buffer.from(data.split(',')[1],'base64'));
console.log('sheet done'); await b.close(); srv.close();
