const {webkit,devices}= require("../../words-src/node_modules/playwright");
const assert=require('node:assert/strict');
(async()=>{
 const b=await webkit.launch();
 const t=await b.newPage({...devices['iPhone 13 Mini'], viewport:{width:375,height:812}});
 const errors=[];t.on('pageerror', e=>errors.push(e.message));
 await t.addInitScript(()=> {
  if(window.top!==window||sessionStorage.seed)return;sessionStorage.seed='1';
  localStorage.setItem("englishflow.progress.v1",JSON.stringify({xp:141,streak:3,words:{}}));
  localStorage.setItem('englishflow.personalWords.localSession.v1','active');
  localStorage.setItem('englishflow.personalWords.v1',JSON.stringify({
   settings:{locale:'ru',theme:'light',difficulty:'easy'},
   items:[['добрый','kind'],['прочь','away'],['получать','receive'],['под','under']].map(([russian,english],i)=>({id:String(i),russian,english,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),archivedAt:null})),
   attempts:[]
  }));
 });
 await t.goto('http://127.0.0.1:4187/');
 await t.getByRole('button',{name:'Открыть меню'}).tap();
 await t.locator('#efMenu').getByRole('button',{name:'Словарь',exact:true}).tap();
 const f=t.frameLocator('#efWordsFrame');
 await f.getByText('добрый',{exact:true}).waitFor();
 await f.getByPlaceholder('Слово или перевод').fill('receive');
 assert(!(await f.getByText('добрый',{exact:true}).isVisible()));
 assert(await f.getByText('получать',{exact:true}).isVisible());
 await t.getByRole('button',{name:'Открыть меню'}).tap();
 await t.locator('#efMenu').getByRole('button',{name:'Добавить слово',exact:true}).tap();
 await f.getByPlaceholder('например, зависит').fill('береги себя');
 await f.getByPlaceholder('for example, depends').fill('take care');
 await f.getByRole('button',{name:'Сохранить',exact:true}).tap();
 await f.getByText('Сохранено',{exact:true}).waitFor();
 await t.getByRole('button',{name:'Открыть меню'}).tap();
 await t.locator('#efMenu').getByRole('button',{name:'Тренировка',exact:true}).tap();
 await f.getByRole('button',{name:'РУС → АНГЛ'}).tap();
 await f.getByRole('button',{name:/^(kind|away|receive|under|take care)$/}).first().tap();
 await f.getByRole('button',{name:'Завершить',exact:true}).last().tap();
 await f.getByText('Тренировка завершена').waitFor();
 await t.getByRole('button',{name:'Открыть меню'}).tap();
 await t.locator('#efMenu').getByRole('button',{name:'Статистика',exact:true}).tap();
 await f.getByText('За всё время',{exact:true}).waitFor();
 await t.getByRole('button',{name:'Открыть меню'}).tap();
 await t.locator('#efMenu').evaluate(async el => {
   await Promise.all(el.getAnimations().map(anim => anim.finished));
   if (getComputedStyle(el).opacity !== '1' || el.getBoundingClientRect().left < 0) throw Error('Menu is not fully presented');
 });
 await t.screenshot({animations:'disabled',scale:'css',path:'/tmp/englishflow-2-shots/webkit-menu.png'});
 await t.locator('#efMenu').getByRole('button',{name:'Словарь',exact:true}).tap();
 const dictWord = f.getByText('береги себя',{exact:true});
 await dictWord.waitFor();
 await dictWord.evaluate(async el => {
   await document.fonts.ready;
   const panel=el.closest('.entrance');
   await Promise.all((panel?.getAnimations() ?? []).map(anim=>anim.finished));
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   if (panel && getComputedStyle(panel).opacity !== '1') throw Error('Dictionary still fading in');
 });
 await t.screenshot({animations:'disabled',scale:'css',path:'/tmp/englishflow-2-shots/webkit-words.png'});
 await t.getByRole('button',{name:'Открыть меню'}).tap();
 await t.locator('#efMenu').getByRole('button',{name:'Настройки',exact:true}).tap();
 await t.getByRole('button',{name:'Настройки словаря и аккаунта',exact:true}).click();
 await f.getByRole('button',{name:'Сложно',exact:true}).tap();
 await t.getByRole('button',{name:'Открыть меню'}).tap();
 await t.locator('#efMenu').getByRole('button',{name:'Тренировка',exact:true}).tap();
 await f.getByRole('button',{name:'АНГЛ → РУС'}).tap();
 const answer=f.getByRole('textbox').first();
 await answer.fill('проверяем напечатанный ответ');
 await f.getByRole('button',{name:'Проверить',exact:true}).tap();
 await f.getByRole('button',{name:'Завершить',exact:true}).last().tap();
 await f.getByText('Тренировка завершена').waitFor();
 const state=await t.evaluate(()=>({items:JSON.parse(localStorage['englishflow.personalWords.v1']).items,attempts:JSON.parse(localStorage['englishflow.personalWords.v1']).attempts,english:JSON.parse(localStorage['englishflow.progress.v1'])}));
 assert.equal(state.items.length,5);assert.equal(state.attempts.length,2);assert.equal(state.english.xp,141);assert.deepEqual(errors,[]);
 console.log('Dictionary search, add, train, stats, storage isolation passed');
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
