const { chromium, webkit, devices } = require("../../words-src/node_modules/playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const base = process.env.EF_TEST_BASE || "http://127.0.0.1:4187/";
const out = process.env.EF_SCREENSHOTS;
const key = "englishflow.personalWords.v1";
const stamp = "2026-12-17T12:00:00Z";
const pairs = [
  ["shower", "душ"],
  ["I would like to book a window seat on the next flight", "Я хотел бы забронировать место у окна на следующий рейс"],
  ["could you tell me how to get to the railway station", "не могли бы вы подсказать, как добраться до железнодорожного вокзала"],
  ["we are looking for a quiet place to stay for the weekend", "мы ищем тихое место, где можно остановиться на выходные"],
  ["uncharacteristically", "совершенно нехарактерным образом"],
  ["subsequently", "впоследствии, через некоторое время"],
];
const items = pairs.map(([english,russian],i)=>({id:"item-"+i,english,russian,createdAt:stamp,updatedAt:stamp,archivedAt:null}));
if (out) fs.mkdirSync(out,{recursive:true});
const mobile = { ...devices["iPhone 13 Mini"], viewport:{width:375,height:812} };
const menu = (p, section) => p.locator('#efMenu').locator('[data-words-section="'+section+'"]');
const screenshot = async (p,name) => {if(out) await p.screenshot({path:path.join(out,name),animations:"disabled",scale:"css"})};
const source = (item,dir) => dir==="en-ru" ? item.english : item.russian;
const target = (item,dir) => dir==="en-ru" ? item.russian : item.english;

async function setup(browser, spec) {
  const context = await browser.newContext({...spec.options,serviceWorkers:"allow",reducedMotion:"reduce", colorScheme:spec.dark?"dark":"light"});
  await context.route("https://*.supabase.co/**",r=>r.abort());
  const page=await context.newPage();
  page.setDefaultTimeout(7500);
  const errors = [];
  page.on("pageerror",error=>errors.push(error.message));
  const seed={items:spec.items||items,attempts:[],settings:{locale:"ru",theme:"system",difficulty:"easy",timezone:"Europe/Moscow"}};
  await page.addInitScript(({key,seed})=>{
    if(window!==top)return;
    if(!localStorage.getItem(key)){
      localStorage.setItem(key,JSON.stringify(seed));
      localStorage.setItem("englishflow.personalWords.localSession.v1","active");
    }
  },{key,seed});
  await page.goto(base);
  if (spec.safe) await page.addStyleTag({content:':root{--words-safe-top:50px;--words-safe-bottom:34px}'});
  await page.locator("#splashScreen").waitFor({state:"hidden"});
  if (spec.dark) {
    await page.locator("#avatarButton").click();
    await page.locator('#profilePopover [data-profile-section="theme"]').click();
    await page.locator('[data-theme-mode="dark"]').click();
    await page.locator("#profileModalClose").click();
    await page.waitForFunction(()=>document.body.classList.contains("dark-theme"));
  }
  await page.locator("#efMenuOpen").click();
  await menu(page,"training").click();
  const frame=page.frameLocator("#efWordsFrame");
  await frame.getByRole("heading",{name:"Начать тренировку"}).waitFor();
  return {page,context,frame,seed,errors};
}
async function open(page, frame, dir) {
  await frame.getByRole("button",{name:dir==="ru-en"?"РУС → АНГЛ":"АНГЛ → РУС",exact:true}).click();
  await frame.locator(".words-quiz h1").waitFor();
}
(async()=>{
 for(const [engine,spec] of [[webkit,{name:"iPhone 13 mini",options:mobile}],[webkit,{name:"iPhone dark",options:mobile,dark:true}],[chromium,{name:"Desktop",options:{viewport:{width:1440,height:900}}}]]) {
  const browser=await engine.launch();
  try {
   const {page,frame,context,seed,errors}=await setup(browser,spec);
   const trigger=frame.getByRole("button",{name:/Сложность по умолчанию/});
   const settings=frame.getByRole("group",{name:"Сложность по умолчанию"});
   await trigger.scrollIntoViewIfNeeded();
   await trigger.click();
   await settings.getByRole("button",{name:"Сложно",exact:true}).waitFor();
   assert.equal(await settings.getByRole("button",{name:"Легко",exact:true}).getAttribute("aria-pressed"),"true");
   await settings.getByRole("button",{name:"Сложно",exact:true}).click();
   await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).settings.difficulty==="hard",key);
   assert((await trigger.textContent()).includes("Сложно"));
   assert.equal(await trigger.getAttribute("aria-expanded"),"false");
   await page.reload();
   await page.locator("#splashScreen").waitFor({state:"hidden"});
   await page.locator("#efMenuOpen").click();await menu(page,"training").click();
   await trigger.waitFor();assert((await trigger.textContent()).includes("Сложно"));
   await open(page,frame,"ru-en");await frame.locator(".words-quiz input").waitFor();
   assert.equal(await frame.locator(".words-quiz-answers button").count(),0);
   await frame.locator(".words-quiz-actions").getByRole("button",{name:"Завершить"}).click();
   await frame.getByRole("button",{name:"На главную",exact:true}).click();
   await trigger.click();
   await settings.getByRole("button",{name:"Легко",exact:true}).click();
   await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).settings.difficulty==="easy",key);
   await open(page,frame,"en-ru");assert.equal(await frame.locator(".words-quiz-answers button").count(),4);
   assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).items,key),seed.items);
   assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).attempts,key),[]);
   assert.deepEqual(errors,[]);
   console.log(spec.name+": card click, both modes, persistence and data integrity passed");
  } finally {await browser.close()}
 }
})().catch(err=>{console.error(err);process.exit(1)});
