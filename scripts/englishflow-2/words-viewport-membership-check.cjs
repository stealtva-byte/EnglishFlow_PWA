const { chromium, webkit, devices } = require("../../words-src/node_modules/playwright");
const assert = require("node:assert/strict");
const vocab = require("../../data/words.json");
const base = process.env.EF_TEST_BASE || "http://127.0.0.1:4187/";
const key = "englishflow.personalWords.v1";
const spell = vocab.find(w => w.word === "spell");
const stamp = "2026-12-17T12:00:00Z";
const seed = {
  settings: {locale:"ru",theme:"light",difficulty:"easy",timezone:"Europe/Moscow"},
  attempts: [],
  items: [{id:"fixture",english:" Spell ",russian:"по буквам (мой перевод)",createdAt:stamp,updatedAt:stamp,archivedAt:null},
    ...Array.from({length:18},(_,i)=>({id:"row-"+i,english:"fixture "+i,russian:"строка "+i,createdAt:stamp,updatedAt:stamp,archivedAt:null}))]
};
(async () => {
  for (const [engine, options] of [[webkit,{...devices["iPhone 13 Mini"],viewport:{width:375,height:812}}],
      [chromium,{viewport:{width:1440,height:900}}]]) {
    const browser = await engine.launch();
    try {
      const context = await browser.newContext({...options,serviceWorkers:"block"});
      await context.route("**/data/words.json",r=>r.fulfill({json:[spell,...vocab.filter(w=>w.id!==spell.id)]}));
      await context.route("https://*.supabase.co/**",r=>r.abort());
      const t=await context.newPage();
      const errors=[]; t.on("pageerror",error=>errors.push(error.message));
      await t.addInitScript(({key,seed})=>{
        if(window!==top)return;
        Math.random=()=>0;
        if(!localStorage.getItem(key)){
          localStorage.setItem(key,JSON.stringify(seed));
          localStorage.setItem("englishflow.personalWords.localSession.v1","active");
        }
      },{key,seed});
      const frame=t.frameLocator("#efWordsFrame");
      const button=t.locator("#cardDictionaryButton");
      const records=async()=>t.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
      const screen=async(section)=> {
        await t.getByRole("button",{name:"Открыть меню"}).click();
        await t.locator(`#efMenu button[data-words-section="${section}"]`).click();
      };
      const enter=async()=>{
        await t.goto(base);
        await t.locator("#splashScreen").waitFor({state:"hidden"});
        await t.locator("#continueLearningButton").click();
        assert.equal(await t.locator("#wordText").textContent(),"spell");
      };
      const saved=async()=>{
        await t.waitForFunction(()=>document.querySelector("#cardDictionaryButton")?.dataset.saved==="true");
        assert(await button.isDisabled());
        assert(await button.locator(".card-dictionary-check").isVisible());
      };
      await enter();
      await saved();
      assert.deepEqual(await records(),seed);
      assert.equal(await t.locator("#efWordsFrame").getAttribute("src"),"words/index.html?v=46&lookup=1");
      const progress=await t.evaluate(()=>localStorage.getItem("englishflow.progress.v1"));
      await t.locator("#revealButton").click();
      await saved();
      await enter();
      await saved();
      for(const [section, title] of [["words","Мои слова"],["training","Начать тренировку"],["stats","Статистика"],["add","Новое слово или фраза"]]){
        await screen(section);
        await frame.getByRole("heading",{name:title,exact:true}).first().waitFor();
        const layout=await t.locator("#efWordsFrame").evaluate(el=>({gap:innerHeight-el.getBoundingClientRect().bottom,width:el.getBoundingClientRect().width,overflow:document.documentElement.scrollWidth>innerWidth}));
        assert(layout.gap>=0&&layout.gap<=12,JSON.stringify(layout));
        assert(!layout.overflow);
        if(section==="words"){
          const end=frame.getByText("строка 17",{exact:true});
          await end.scrollIntoViewIfNeeded();
          assert(await end.isVisible());
        }
      }
      // Archive the current word via the dictionary button and revisit the unchanged learning card.
      await screen("words");
      await frame.getByPlaceholder("Слово или перевод").fill("spell");
      await frame.getByRole("button",{name:"Архивировать"}).click();
      await t.getByRole("button",{name:"Открыть меню"}).click();
      await t.locator('#efMenu button[data-view="cards"]').click();
      await t.waitForFunction(()=>!document.querySelector("#cardDictionaryButton").disabled);
      await button.click();
      await t.getByText("Слово и перевод сохранены",{exact:true}).waitFor();
      await saved();
      const result=await records();
      assert.equal(result.items.filter(x=>!x.archivedAt&&x.english.trim().toLowerCase()==="spell").length,1);
      assert.equal(result.items.find(x=>x.id==="fixture").russian,seed.items[0].russian);
      assert.equal(await t.evaluate(()=>localStorage.getItem("englishflow.progress.v1")),progress);
      await enter();
      await saved();
      assert.deepEqual(errors,[]);
      console.log(engine.name()+": viewport (4 sections), existing spell, restart, archive, resave, no duplicate, progress unchanged");
    } finally { await browser.close(); }
  }
})().catch(err=>{console.error(err);process.exit(1)});
