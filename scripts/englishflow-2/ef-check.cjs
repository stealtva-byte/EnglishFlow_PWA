const {webkit,chromium,devices}= require("../../words-src/node_modules/playwright");
const assert=require('node:assert/strict');
const fs=require('node:fs');
const words=JSON.parse(fs.readFileSync(require('node:path').resolve(__dirname, '../../data/words.json'),'utf8'));
(async()=>{
 for (const [engine, options] of [[webkit,{...devices['iPhone 13 Mini'], viewport:{width:375,height:812}}],[chromium,{viewport:{width:1440,height:960}}]]) {
  const b=await engine.launch();const t=await b.newPage(options);const errors=[];t.on('pageerror', e=>errors.push(e.message));
  await t.addInitScript(ids=>{
   if(sessionStorage.seed)return; sessionStorage.seed='1';
   localStorage.setItem('englishflow.progress.v1',JSON.stringify({xp:59558,streak:46,words:Object.fromEntries(ids.map(id=>[id,{correct:2,mistakes:0,reviews:2}]))}));
   localStorage.setItem('englishflow.celebratedStages.v1','[1,2,3,4]');
  },words.slice(0,492).map(w=>w.id));
  await t.goto('http://127.0.0.1:4187/');
  await t.locator('#splashScreen').waitFor({state:'hidden'});
  assert.equal(await t.locator('#heroStageIcon').getAttribute('href'),'#ef-plane');
  assert.equal(await t.locator('#heroStagePercent').textContent(),'82%');
  assert.equal(await t.locator('#heroKnown').textContent(),'492');
  assert(await t.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  await t.locator('.ef-books').evaluate(image=>image.decode());
  await t.screenshot({animations:'disabled',scale:'css',path:'/tmp/englishflow-2-shots/'+engine.name()+'-home.png'});
  if(engine===webkit){
    await t.locator('.ef-words-card').scrollIntoViewIfNeeded();
    await t.screenshot({animations:'disabled',scale:'css',path:'/tmp/englishflow-2-shots/webkit-words-card.png'});
    await t.evaluate(()=>window.scrollTo(0,0));
    for(const [view,label] of [['games','Игры'],['dialogues','Диалоги'],['progress','Прогресс'],['home','Главная']]){
     await t.getByRole('button',{name:'Открыть меню'}).tap();
     if(view==='games')await t.screenshot({animations:'disabled',scale:'css',path:'/tmp/englishflow-2-shots/webkit-menu.png'});
     await t.locator('#efMenu').getByRole('button',{name:label,exact:true}).tap();
     assert(await t.locator('#'+view+'View').isVisible());
     assert(!(await t.locator('#efMenu').isVisible()));
    }
    await t.getByRole('button',{name:'Открыть меню'}).tap();
    await t.locator('#efMenu').getByRole('button',{name:'Настройки',exact:true}).tap();
    assert(await t.locator('#profileModal').isVisible());
    await t.locator('#profileModal').locator('[data-theme-mode="dark"]').click();
    assert(await t.locator('.dark-theme').count());
    await t.locator('#profileModalClose').click();
    await t.screenshot({animations:'disabled',scale:'css',path:'/tmp/englishflow-2-shots/webkit-dark.png'});
  }
  await t.getByRole('button',{name:'Продолжить обучение',exact:true}).click();
  assert(await t.locator('#cardsView').isVisible());assert.deepEqual(errors,[]);
  console.log(engine.name(),'passed');
  await b.close();
 }
})().catch(e=>{console.error(e);process.exit(1)});
