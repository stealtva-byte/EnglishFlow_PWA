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
async function geometry(frame) {
  return frame.locator(".words-quiz").evaluate(el=>{
    const sc=el.querySelector(".words-quiz-scroll");
    const box=n=>{const r=n.getBoundingClientRect();return [r.top,r.bottom,r.height];};
    return {
      vh:innerHeight,h:document.documentElement.scrollHeight,w:document.documentElement.scrollWidth,
      vw:innerWidth,rootY:scrollY,scY:sc.scrollTop,scH:sc.scrollHeight,scClient:sc.clientHeight,
      head:box(el.querySelector("header")),foot:box(el.querySelector("footer")),next:box(el.querySelector("footer button:last-child")),
      prompt:box(el.querySelector("h1")), promptStyle:[getComputedStyle(el.querySelector("h1")).fontSize,getComputedStyle(el.querySelector("h1")).lineHeight,el.querySelector("h1").dataset.long,el.querySelector("h1").textContent,el.querySelector("h1").offsetWidth], options:[...el.querySelectorAll(".words-quiz-answers button")].map(box)
    };
  });
}
async function checkMobile(page, frame, safe, overflow=false) {
  const outer=await page.locator("#efWordsFrame").evaluate(el=>({top:el.getBoundingClientRect().top,
    bottom:el.getBoundingClientRect().bottom,vh:innerHeight,h:document.documentElement.scrollHeight,w:document.documentElement.scrollWidth,vw:innerWidth,y:scrollY}));
  assert.equal(outer.y,0);
  assert(outer.h<=outer.vh && outer.w<=outer.vw,JSON.stringify(outer));
  assert.equal(outer.top,safe?50:0);
  assert.equal(outer.vh-outer.bottom,safe?34:0);
  assert.equal(await page.locator("#efMenuOpen").isVisible(),false);
  const g=await geometry(frame);
  assert(g.h<=g.vh+1 && g.w<=g.vw && g.rootY===0,JSON.stringify(g));
  if(!overflow) assert(g.scH<=g.scClient+1 && g.scY===0,JSON.stringify(g));
  assert(g.foot[1]<=g.vh && g.next[2]>=44,JSON.stringify(g));
  assert(g.options.every(([, , height])=>height>=44),JSON.stringify(g));
  return g;
}
async function answerRun(s,spec,dir,num,label) {
  const {page,frame,seed}=s;
  await open(page,frame,dir);
  const next=frame.getByRole("button",{name:"Дальше"});
  const prompt=frame.locator(".words-quiz h1");
  const opts=frame.locator(".words-quiz-answers button");
  if(spec.mobile) await page.locator("#efMenuOpen").waitFor({state:"hidden"});
  const checked=new Set();
  for(let i=0;i<num;i++){
    await prompt.evaluate(() => new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const displayed=await prompt.textContent();
    checked.add(displayed);
    const item=seed.items.find(row=>source(row,dir)===displayed);
    assert(item);
    const expected=target(item,dir);
    assert(await next.isDisabled());
    assert.equal(await opts.count(),4);
    const before=spec.mobile?await checkMobile(page,frame,spec.safe):await geometry(frame);
    const texts=await opts.allTextContents();
    assert(texts.includes(expected));
    const wrong=i%3===1;
    await opts.nth(wrong ? texts.findIndex(x=>x!==expected) : texts.indexOf(expected)).click();
    const status=frame.locator(".words-quiz-feedback");
    await status.getByText(wrong? /^Неверно/ : "Верно",{exact:!wrong}).waitFor();
    assert(await next.isEnabled());
    if(wrong) assert((await status.textContent()).includes(expected));
    const after=spec.mobile?await checkMobile(page,frame,spec.safe):await geometry(frame);
    if(spec.mobile) {
      for(const field of ["prompt","options","foot","next"]) assert.deepEqual(after[field],before[field],field+JSON.stringify({before,after}));
    } else assert(await page.locator("#efMenuOpen").isVisible());
    if(spec.shots && i===0 && label==="primary") await screenshot(page,"EnglishFlow — iPhone 13 mini — верно.png");
    if(spec.shots && i===1 && label==="primary") await screenshot(page,"EnglishFlow — iPhone 13 mini — неверно.png");
    if(spec.dark && i===1) {
      assert.equal(await frame.locator("html").getAttribute("data-theme"),"dark");
      await screenshot(page,"EnglishFlow — iPhone 13 mini — тёмная тема.png");
    }
    if(spec.name==="Chromium desktop" && i===0) await screenshot(page,"EnglishFlow — десктоп.png");
    if(i<num-1) await next.click();
  }
  if(num>=20) assert(checked.size>=4, "Expected several unique short and long questions");
  if (label==="primary") await frame.locator(".words-quiz-actions").getByRole("button",{name:"Завершить"}).click();
  else await frame.locator(".words-quiz-head").getByRole("button",{name:"Завершить"}).click();
  await frame.getByRole("heading",{name:"Тренировка завершена"}).waitFor();
  await page.locator("#efMenuOpen").waitFor({state:"visible"});
  return num;
}
async function hard(s,spec,dir) {
  const {page,frame,seed}=s;
  await page.locator("#avatarButton").click();
  await page.locator('#profilePopover [data-profile-section="theme"]').click();
  await page.locator('[data-words-section="settings"]').click();
  await frame.getByRole("button",{name:"Сложно",exact:true}).click();
  await page.locator("#efMenuOpen").click();
  await menu(page,"training").click();
  await open(page,frame,dir);
  const input=frame.locator(".words-quiz input");
  if (spec.safe && dir==="ru-en") {
    // Simulate the visual viewport resize that iOS sends when it opens its keyboard.
    await page.evaluate(()=>{
      Object.defineProperty(visualViewport,"height",{configurable:true,value:260});
      visualViewport.dispatchEvent(new Event("resize"));
    });
    const main=await page.locator(".words-active .main").boundingBox();
    const g=await geometry(frame);
    assert.equal(main.height,260);
    assert(g.scH>g.scClient && g.foot[1]<=g.vh && g.h<=g.vh+1,JSON.stringify(g));
    await page.evaluate(()=>{
      delete visualViewport.height;
      visualViewport.dispatchEvent(new Event("resize"));
    });
  }
  const h=frame.locator(".words-quiz h1");
  for (const [i,wrong] of [false,true].entries()) {
    const displayed=await h.textContent();
    const expected=target(seed.items.find(row=>source(row,dir)===displayed),dir);
    if (i===0) {
      await input.evaluate((_, transcript)=>{
        Object.defineProperty(window,"SpeechRecognition",{configurable:true,value:class {
          start() {
            setTimeout(()=>{
              this.onresult({results:[[{transcript}]]});
              this.onend();
            },50);
          }
        }});
      },expected);
      await frame.getByRole("button",{name:"Ответить голосом",exact:true}).click();
      await input.evaluate((el,needle) => new Promise((resolve,reject) => {
        const deadline=Date.now()+1500;
        const wait=()=> el.value===needle ? resolve() : Date.now()>deadline ? reject(Error("Voice transcript not loaded")) : setTimeout(wait,20);
        wait();
      }),expected);
      assert.equal(await input.inputValue(), expected);
    } else await input.fill("намеренно ошибочный ответ");
    await frame.getByRole("button",{name:"Проверить",exact:true}).click();
    await frame.locator(".words-quiz-feedback").getByText(wrong?/^Неверно/:"Верно",{exact:!wrong}).waitFor();
    if(spec.mobile) await checkMobile(page,frame,spec.safe);
    if(i===0) await frame.getByRole("button",{name:"Дальше"}).click();
  }
  await frame.locator(".words-quiz-actions").getByRole("button",{name:"Завершить"}).click();
  await frame.getByRole("heading",{name:"Тренировка завершена"}).waitFor();
  await page.locator("#efMenuOpen").waitFor({state:"visible"});
  return 2;
}
async function verifyStore(s,count,progress) {
  const {page,frame,seed}=s;
  let records=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
  assert.equal(records.attempts.length,count);
  assert.equal(new Set(records.attempts.map(x=>x.id)).size,count);
  assert(records.attempts.some(x=>x.isCorrect) && records.attempts.some(x=>!x.isCorrect));
  assert.deepEqual(records.items,seed.items);
  assert.equal(await page.evaluate(()=>localStorage.getItem("englishflow.progress.v1")),progress);
  await page.reload();
  await page.locator("#splashScreen").waitFor({state:"hidden"});
  await page.locator("#efMenuOpen").click();
  await menu(page,"stats").click();
  await frame.getByRole("heading",{name:"Статистика",exact:true}).waitFor();
  assert((await frame.locator(".dashboard-card").allTextContents()).some(t=>t.includes(String(count))));
  assert.deepEqual(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),records);
}
(async()=>{
  for(const [engine,spec] of [
    [webkit,{name:"WebKit iPhone 13 mini / simulated PWA safe areas",options:mobile,mobile:true,safe:true,shots:true,rounds:24,all:true}],
    [webkit,{name:"WebKit iPhone 13 mini / shorter browser viewport",options:{...mobile,viewport:{width:375,height:650}},mobile:true,dark:true,rounds:5}],
    [chromium,{name:"Chromium Android compact",options:{...devices["Pixel 7"],viewport:{width:360,height:720}},mobile:true,rounds:5}],
    [chromium,{name:"Chromium desktop",options:{viewport:{width:1440,height:900}},rounds:6,all:true}],
    [webkit,{name:"WebKit desktop",options:{viewport:{width:1440,height:900}},rounds:4}]
  ]) {
    const browser=await engine.launch();
    try {
      const s=await setup(browser,spec);
      const progress=await s.page.evaluate(()=>localStorage.getItem("englishflow.progress.v1"));
      let count=await answerRun(s,spec,"ru-en",spec.rounds,"primary");
      if(spec.all) {
        await s.frame.getByRole("button",{name:"Ещё раз",exact:true}).click();
        await s.frame.locator(".words-quiz-head").getByRole("button",{name:"Завершить"}).click();
        await s.frame.getByRole("heading",{name:"Тренировка завершена"}).waitFor();
        await s.frame.getByRole("button",{name:"На главную",exact:true}).click();
        count+=await answerRun(s,spec,"en-ru",4,"reverse");
        count+=await hard(s,spec,"ru-en");
        count+=await hard(s,spec,"en-ru");
      }
      await verifyStore(s,count,progress);
      if (spec.name==="Chromium Android compact") {
        await s.page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
        await s.context.setOffline(true);
        await s.page.reload();
        await s.page.locator("#efMenuOpen").click();
        await menu(s.page,"training").click();
        await open(s.page,s.frame,"ru-en");
        await s.page.locator("#efMenuOpen").waitFor({state:"hidden"});
        await checkMobile(s.page,s.frame,false);
        assert.equal(await s.frame.locator(".words-quiz-answers button").count(),4);
        console.log("Chromium PWA: full-screen training opens after offline reload with cached assets");
      }
      assert.deepEqual(s.errors,[]);
      console.log(spec.name+": "+count+" answers, pinned controls, results persisted");
    } finally {await browser.close();}
  }
})().catch(err=>{console.error(err);process.exit(1);});
