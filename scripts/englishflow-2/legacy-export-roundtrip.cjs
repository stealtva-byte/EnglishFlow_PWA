const {webkit,devices}=require("../../words-src/node_modules/playwright");
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
(async()=>{
 const b=await webkit.launch();
 const old=await b.newPage({...devices["iPhone 13 Mini"],viewport:{width:375,height:812},acceptDownloads:true});
 old.setDefaultTimeout(7500);
 const now=new Date().toISOString();
 const item=(id,russian,english,archivedAt=null)=>({id,russian,english,createdAt:now,updatedAt:now,archivedAt});
 const initial={items:[item("a","слово","word"),item("b","старая карточка","old",now)],attempts:[
  {id:"try-a",vocabularyItemId:"a",direction:"ru-en",difficulty:"easy",answer:"word",isCorrect:true,createdAt:now},
  {id:"try-b",vocabularyItemId:"b",direction:"en-ru",difficulty:"hard",answer:"старая карточка",isCorrect:true,createdAt:now}
 ],settings:{locale:"ru",theme:"light",difficulty:"hard",timezone:"Europe/Moscow"}};
 await old.addInitScript(data=>{
  for(const key of ["items","attempts","settings"])localStorage.setItem("flowwords."+key,JSON.stringify(data[key]));
  localStorage.setItem("flowwords.local-session","active");
 },initial);
 await old.goto("http://127.0.0.1:4193/flowwords-preview/");
 await old.getByRole("button",{name:"Настройки",exact:true}).tap();
 console.log("Legacy settings reached");
 const downloadP=old.waitForEvent("download");
 await old.getByRole("button",{name:"Скачать копию словаря",exact:true}).tap();
 const download=await downloadP;
 console.log("Legacy backup downloaded");
 const payload=await fs.readFile(await download.path());
 assert.deepEqual(JSON.parse(payload).snapshot,initial);
 assert.deepEqual(await old.evaluate(()=>JSON.parse(localStorage["flowwords.items"])),initial.items);
 const merged=await b.newPage({...devices["iPhone 13 Mini"],viewport:{width:375,height:812}});
 await merged.addInitScript(()=>{
  if(window!==top || sessionStorage.getItem("setup"))return;
  sessionStorage.setItem("setup","1");
  localStorage.setItem("englishflow.personalWords.localSession.v1","active");
  localStorage.setItem("englishflow.progress.v1",JSON.stringify({xp:59558,streak:46,words:{}}));
 });
 await merged.goto("http://127.0.0.1:4187/?words=settings");
 const frame=merged.frameLocator("#efWordsFrame");
 merged.setDefaultTimeout(7500);
 const selector=frame.locator('input[type="file"]');
 await selector.setInputFiles({name:"FlowWords_Backup.json",mimeType:"application/json",buffer:payload});
 await frame.getByText("Сохранено",{exact:true}).waitFor().catch(async e=>{console.error(await frame.locator("body").innerText());throw e;});
 const state=await merged.evaluate(()=>({
  personal:JSON.parse(localStorage["englishflow.personalWords.v1"]),
  progress:JSON.parse(localStorage["englishflow.progress.v1"])
 }));
 assert.deepEqual(state.personal,initial);
 assert.equal(state.progress.xp,59558);assert.equal(state.progress.streak,46);
 await selector.setInputFiles({name:"FlowWords_Backup.json",mimeType:"application/json",buffer:payload});
 await frame.getByText(/Не удалось восстановить/).waitFor();
 await b.close();
 console.log("Legacy user-visible export, all test card and attempt IDs, settings, independent XP, refusal to overwrite");
})().catch(err=>{console.error(err);process.exit(1);});
