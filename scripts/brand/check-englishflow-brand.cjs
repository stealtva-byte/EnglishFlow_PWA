const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {chromium,webkit,devices}= require('../../words-src/node_modules/playwright');
const dst=process.env.EF_BRAND_EXPORT||'/tmp/ef-brand-export';
const base=process.env.EF_TEST_BASE||'http://127.0.0.1:4187/';
const root=path.resolve(__dirname,'../..');
const dim=name=>{const b=fs.readFileSync(path.join(root,'icons/brand',name+'.png'));return [b.readUInt32BE(16),b.readUInt32BE(20)];};
(async()=>{
 fs.mkdirSync(dst,{recursive:true});
 for(const [name,n] of [['app-icon-1024',1024],['app-icon-192',192],['app-icon-512',512],['app-icon-maskable-512',512],['apple-touch-icon',180],['favicon-16',16],['favicon-32',32],['favicon-48',48]]) assert.deepEqual(dim(name),[n,n]);
 assert.deepEqual(dim('englishflow-og'),[1200,630]);
 const ico=fs.readFileSync(path.join(root,'favicon.ico'));
 assert.equal(ico.readUInt16LE(2),1);assert.equal(ico.readUInt16LE(4),3);
 for(const [engine, options] of [[webkit,{...devices['iPhone 13 Mini'],viewport:{width:375,height:812}}],[chromium,{viewport:{width:1440,height:960}}]]) {
  const b=await engine.launch();
  for(const tone of ['light','dark']){
   const p=await b.newPage({...options,serviceWorkers:'block',reducedMotion:'reduce'});const errors=[];p.on('pageerror', e=>errors.push(e.message));
   await p.addInitScript(tone=>{
    if(window!==top || sessionStorage.getItem('brand-seeded'))return;
    sessionStorage.setItem('brand-seeded','1');
    localStorage.setItem('englishflow.settings.v1',JSON.stringify({themeMode:tone}));
    localStorage.setItem('englishflow.progress.v1',JSON.stringify({xp:59558,streak:46,words:{}}));
   },tone);
   let release;
   const hold=new Promise(yes=>{release=yes;});
   await p.route('**/data/words.json',async route=>{await hold;await route.continue();});
   try{
    await p.goto(base,{waitUntil:'domcontentloaded'});
    await p.locator('.splash-mark .ef-brand-'+tone).waitFor();
    await p.locator('.splash-mark .ef-brand-'+tone).evaluate(img=>img.decode());
    if(engine===webkit)await p.screenshot({path:path.join(dst,'EnglishFlow-splash-'+tone+'.png'),animations:'disabled',scale:'css'});
   }finally{release();}
   await p.locator('#splashScreen').waitFor({state:'hidden'});
   const logo=p.locator('.topbar .ef-brand-'+tone);await logo.evaluate(img=>img.decode());
   assert(await logo.isVisible());
   assert(!(await p.locator('.topbar .ef-brand-'+(tone==='light'?'dark':'light')).isVisible()));
   const [menu, brand, avatar]=await Promise.all([p.locator('#efMenuOpen').boundingBox(),logo.boundingBox(),p.locator('#avatarButton').boundingBox()]);
   assert(menu.x+menu.width<=brand.x && brand.x+brand.width<=avatar.x);
   const middle=el=>el.y+el.height/2;
   assert(Math.abs(middle(menu)-middle(brand))<2 && Math.abs(middle(brand)-middle(avatar))<2);
   assert(await p.locator('.ef-books').evaluate(img=>img.src.endsWith('/study-books-3d.png')));
   assert.equal(await p.locator('#heroXp').textContent(),'59 558 XP');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
   const url=new URL(await p.locator('link[rel=icon][type="image/svg+xml"]').getAttribute('href'),base);
   assert((await p.request.get(url.href)).ok());
   const manifest=await p.request.get(new URL(await p.locator('link[rel=manifest]').getAttribute('href'),base).href);
   const manifestData=await manifest.json();
   assert.equal(manifestData.start_url,'./index.html'); assert.equal(manifestData.scope,'./');
   for(const icon of manifestData.icons) assert((await p.request.get(new URL(icon.src,base).href)).ok());
   const screenshotName=engine===webkit?'iPhone-13-mini':'desktop';
   await p.screenshot({path:path.join(dst,'EnglishFlow-'+screenshotName+'-'+tone+'.png'),animations:'disabled',scale:'css',clip:{x:0,y:0,width:options.viewport.width,height:engine===webkit?420:480}});
   await p.locator('#efMenuOpen').click();
   await p.locator('#efMenu').getByRole('button',{name:'Словарь',exact:true}).click();
   const auth=p.frameLocator('#efWordsFrame');
   await auth.locator('.words-brand-'+tone).waitFor();await auth.locator('.words-brand-'+tone).evaluate(img=>img.decode());
   assert.deepEqual(errors,[]);
   await p.close();
   console.log(screenshotName,tone,'header, launch, browser favicon, manifest, dictionary auth');
  }
  await b.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
