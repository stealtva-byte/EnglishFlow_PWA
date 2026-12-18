const {webkit,chromium,devices}= require("../../words-src/node_modules/playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const words=JSON.parse(fs.readFileSync(path.resolve(__dirname,"../../data/words.json"),"utf8"));
(async()=>{
 for(const [engine, options] of [[webkit,{...devices["iPhone 13 Mini"],viewport:{width:375,height:812}}],[chromium,{viewport:{width:1440,height:960}}]]) {
  const b=await engine.launch();
  const t=await b.newPage(options);
  const errors=[];t.on("pageerror", e=>errors.push(e.message));
  await t.addInitScript(()=>{
    if(window!==top)return;
    Math.random=()=>0;
    localStorage.setItem("englishflow.personalWords.localSession.v1","active");
    if (!localStorage.getItem("englishflow.personalWords.v1")) localStorage.setItem("englishflow.personalWords.v1",JSON.stringify({
      settings:{locale:"ru",theme:"light",difficulty:"easy",timezone:"Europe/Moscow"},items:[],attempts:[]
    }));
  });
  const button=t.locator("#cardDictionaryButton");
  const inCards=async()=>{
    await t.goto("http://127.0.0.1:4187/");
    await t.locator("#splashScreen").waitFor({state:"hidden"});
    await t.locator("#continueLearningButton").click();
    await button.waitFor({state:"visible"});
  };
  await inCards();
  const title=await t.locator("#wordText").textContent();
  const translated=words.find(entry=>entry.word===title)?.translation;
  assert(translated);
  const progressBefore=await t.evaluate(()=>localStorage.getItem("englishflow.progress.v1"));
  const xpBefore=await t.locator("#xpValue").textContent();
  await button.click();
  await t.getByText("Слово и перевод сохранены",{exact:true}).waitFor();
  assert.equal(await t.locator("#wordText").textContent(), title);
  assert.equal(await t.locator("#translationText").textContent(), "Нажми «Показать перевод»");
  assert.equal(await t.locator("#xpValue").textContent(),xpBefore);
  assert.equal(await t.evaluate(()=>localStorage.getItem("englishflow.progress.v1")),progressBefore);
  assert(await t.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  const records=async()=>t.evaluate(()=>JSON.parse(localStorage.getItem("englishflow.personalWords.v1")).items);
  assert.deepEqual((await records()).map(({english,russian})=>[english,russian]),[[title,translated]]);
  assert(await button.isDisabled());
  await t.locator("#revealButton").click();
  assert.equal(await t.locator("#translationText").textContent(),translated);
  if(engine===webkit) {
   await t.locator(".word-card").scrollIntoViewIfNeeded();
   await t.screenshot({path:"/tmp/englishflow-2-shots/card-save.png",animations:"disabled",scale:"css"});
  }
  await t.getByRole("button",{name:"Открыть меню"}).click();
  await t.locator("#efMenu").getByRole("button",{name:"Словарь",exact:true}).click();
  await t.frameLocator("#efWordsFrame").getByText(title,{exact:true}).waitFor();
  await t.frameLocator("#efWordsFrame").getByText(translated,{exact:true}).waitFor();
  await inCards();
  assert.equal(await t.locator("#wordText").textContent(),title);
  await t.waitForFunction(()=>document.querySelector("#cardDictionaryButton").dataset.saved==="true");
  assert(await button.isDisabled());
  assert.equal((await records()).length,1);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),"save without switching cards or exposing translation, persistence, duplicate protection, dictionary row");
  await b.close();
 }
})().catch(err=>{console.error(err);process.exit(1);});
