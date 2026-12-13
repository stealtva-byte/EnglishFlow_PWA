const {webkit,chromium,devices}= require("../../words-src/node_modules/playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await (process.env.EF_OFFLINE_ENGINE === "chromium" ? chromium : webkit).launch();
 const context=await browser.newContext({...devices["iPhone 13 Mini"],viewport:{width:375,height:812}});
 const page=await context.newPage();
 const base=process.env.EF_TEST_BASE || "http://127.0.0.1:4187/";
 const now=new Date().toISOString();
 const entry=(id,russian,english,archivedAt=null)=>({id,russian,english,createdAt:now,updatedAt:now,archivedAt});
 const initial={words:[entry("a","слово","word"),entry("b","сохранить","save"),entry("c","старая карточка","old",now)],attempts:[
   {id:"try-a",vocabularyItemId:"a",direction:"ru-en",difficulty:"easy",answer:"word",isCorrect:true,createdAt:now},
   {id:"try-c",vocabularyItemId:"c",direction:"en-ru",difficulty:"hard",answer:"старая карточка",isCorrect:true,createdAt:now}
 ]};
 await page.addInitScript(data=>{
   if(window!==top || sessionStorage.getItem("setup"))return;
   sessionStorage.setItem("setup","1");
   localStorage.setItem("flowwords.local-session","active");
   localStorage.setItem("flowwords.settings",JSON.stringify({locale:"ru",theme:"light",difficulty:"hard",timezone:"Europe/Moscow"}));
   localStorage.setItem("flowwords.items",JSON.stringify(data.words));
   localStorage.setItem("flowwords.attempts",JSON.stringify(data.attempts));
   localStorage.setItem("englishflow.progress.v1",JSON.stringify({xp:59558,streak:46,words:{}}));
 },initial);
 await page.goto(base);
 await page.locator("#splashScreen").waitFor({state:"hidden"});
 await page.evaluate(async () => {await navigator.serviceWorker.ready;});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const keys=await page.evaluate(async()=>{
  const keys=await caches.keys();
  const cache=await caches.open(keys.find(k=>k.startsWith("englishflow-v")));
  return (await cache.keys()).map(request=>new URL(request.url).pathname);
 });
 assert(keys.some(key=>key.endsWith("words/index.html")));
 // No visit to the dictionary while online: first load is from the PWA precache.
 await context.setOffline(true);
 await page.getByRole("button",{name:"Открыть меню"}).tap();
 await page.locator("#efMenu").getByRole("button",{name:"Словарь",exact:true}).tap();
 const frame=page.frameLocator("#efWordsFrame");
 try { await frame.getByText("сохранить",{exact:true}).waitFor({timeout:8000}); }
 catch (err) {
   for(const f of page.frames()) console.error("Frame:",f.url(),(await f.locator("body").innerText({timeout:1000}).catch(()=>"-")).slice(0,200));
   throw err;
 }
 assert.equal(await frame.getByText("старая карточка",{exact:true}).count(),0);
 await page.waitForFunction(()=>localStorage.getItem("englishflow.personalWords.v1"));
 const after=await page.evaluate(()=>({personal:JSON.parse(localStorage["englishflow.personalWords.v1"]),
   previous:JSON.parse(localStorage["flowwords.items"]),learn:JSON.parse(localStorage["englishflow.progress.v1"])}));
 assert.deepEqual(after.personal.items,initial.words);
 assert.deepEqual(after.personal.attempts,initial.attempts);
 assert.deepEqual(after.previous,initial.words);
 assert.equal(after.personal.settings.difficulty,"hard");
 assert.equal(after.learn.xp,59558);
 assert.equal(after.learn.streak,46);
 await browser.close();
 console.log("Offline first open, legacy active and archived words, attempt history and EnglishFlow progress preserved");
})().catch(err=>{console.error(err);process.exit(1);});
