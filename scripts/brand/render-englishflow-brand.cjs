const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium}=require('../../words-src/node_modules/playwright');
const root=path.resolve(__dirname,'../..');
const dir=path.join(root,'icons/brand');
const get=name=>fs.readFileSync(path.join(dir,name+'.svg'),'utf8');
(async()=>{
 const browser=await chromium.launch();
 const page=await browser.newPage();
 async function png(src,name,w,h){
  await page.setViewportSize({width:w,height:h});
  await page.setContent('<style>html,body{margin:0}svg{display:block;width:100vw;height:100vh}</style>'+src);
  return page.screenshot({path:name,omitBackground:true,animations:'disabled'});
 }
 for (const [file,dim,asset] of [['app-icon-1024',1024,'icon-master'],['app-icon-512',512,'icon-master'],['app-icon-192',192,'icon-master'],['apple-touch-icon',180,'icon-master'],['app-icon-maskable-512',512,'icon-maskable']]) await png(get(asset),path.join(dir,file+'.png'),dim,dim);
 const iconImages=[];
 for(const n of [16,32,48]) iconImages.push([n,await png(get('favicon'),path.join(dir,'favicon-'+n+'.png'),n,n)]);
 const hdr=Buffer.alloc(6+16*iconImages.length);hdr.writeUInt16LE(1,2);hdr.writeUInt16LE(iconImages.length,4);
 let off=hdr.length;
 for(const [idx,[n,buf]] of iconImages.entries()){const i=6+idx*16;hdr[i]=n;hdr[i+1]=n;hdr.writeUInt16LE(1,i+4);hdr.writeUInt16LE(32,i+6);hdr.writeUInt32LE(buf.length,i+8);hdr.writeUInt32LE(off,i+12);off+=buf.length;}
 fs.writeFileSync(path.join(root,'favicon.ico'),Buffer.concat([hdr,...iconImages.map(x=>x[1])]));
 const illustration='data:image/svg+xml;base64,'+Buffer.from(get('horizontal-light')).toString('base64');
 const og='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#f8f3ff"/><stop offset="1" stop-color="#e4d7fb"/></linearGradient></defs><rect width="1200" height="630" fill="url(#bg)"/><circle cx="1065" cy="93" r="220" fill="#d9c6fb"/><circle cx="29" cy="632" r="201" fill="#e1d3fa"/><image href="'+illustration+'" x="210" y="215" width="780" height="200"/></svg>';
 await png(og,path.join(dir,'englishflow-og.png'),1200,630);
 if(process.env.EF_BRAND_EXPORT){
  const dst=process.env.EF_BRAND_EXPORT;fs.mkdirSync(dst,{recursive:true});
  for(const tone of ['light','dark']) for(const [name,w,h] of [['horizontal',900,230],['vertical',900,554],['mark',512,342]]) await png(get(name+'-'+tone),path.join(dst,name+'-'+tone+'.png'),w,h);
  const url=name=>'data:image/svg+xml;base64,'+Buffer.from(get(name)).toString('base64');
  const icon=n=>'data:image/png;base64,'+fs.readFileSync(path.join(dir,n+'.png')).toString('base64');
  await page.setViewportSize({width:1000,height:1180});
  await page.setContent(`<style>*{box-sizing:border-box}body{margin:0;padding:40px;background:#f4effc;color:#261147;font:16px system-ui}h1{font-size:30px;margin:0 0 26px}.card{border-radius:24px;padding:24px;min-height:365px;background:#fff}.row{display:grid;grid-template-columns:1fr 1fr;gap:18px}.dark{background:#1e1634;color:#fff}.line{display:flex;align-items:center;justify-content:center;height:120px}.v{width:205px}.h{width:280px}.m{width:89px}figure{display:grid;justify-items:center;flex:1;margin:0}figcaption{font-size:13px;margin-top:8px}.chips{margin-top:20px;min-height:320px}.tile{width:145px;border-radius:33px}.favicon{display:flex;align-items:center;gap:22px;justify-content:center;margin-top:18px}.dim{font-size:13px;opacity:.72}</style><h1>EnglishFlow · айдентика</h1><div class="row">${['light','dark'].map((t,i)=>`<section class="card ${i?'dark':''}"><b>${i?'Тёмная тема':'Светлая тема'}</b><div class="line"><figure><img class="h" src="${url('horizontal-'+t)}"><figcaption>Горизонтальный</figcaption></figure></div><div class="line"><figure><img class="v" src="${url('vertical-'+t)}"><figcaption>Вертикальный</figcaption></figure><figure><img class="m" src="${url('mark-'+t)}"><figcaption>Знак</figcaption></figure></div></section>`).join('')}</div><div class="row"><section class="card chips"><b>Иконка приложения</b><div class="favicon"><figure><img class="tile" src="${icon('app-icon-512')}"><figcaption>iPhone / PWA</figcaption></figure><figure><img class="tile" style="border-radius:50%" src="${icon('app-icon-maskable-512')}"><figcaption>Маска Android</figcaption></figure></div></section><section class="card chips"><b>Favicon · реальный размер</b><div class="favicon">${[16,32,48].map(n=>`<figure><img src="${icon('favicon-'+n)}" width="${n}" height="${n}"><figcaption>${n} px</figcaption></figure>`).join('')}</div><div class="favicon"><img src="${url('favicon')}" width="98" height="98"></div></section></div>`);
  await page.evaluate(()=>Promise.all(Array.from(document.images,img=>img.decode())));
  await page.screenshot({path:path.join(dst,'EnglishFlow-brand.png'),clip:{x:0,y:0,width:1000,height:860}});
 }
 await browser.close();
 assert(fs.statSync(path.join(root,'favicon.ico')).size>500);
})().catch(err=>{console.error(err);process.exit(1);});
