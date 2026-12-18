const { chromium } = require("../../words-src/node_modules/playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vocab = require("../../data/words.json");
const base = process.env.EF_TEST_BASE || "http://127.0.0.1:4187/";
const key = "englishflow.personalWords.v1";
const spell = vocab.find(w=>w.word==="spell");
const url = fs.readFileSync(path.resolve(__dirname,"../../words/app.js"),"utf8").match(/https:\/\/[a-z0-9]+\.supabase\.co/)?.[0];
assert(url,"Run with the deployed public configuration, mocked below");
const storageKey = "sb-"+new URL(url).hostname.split(".")[0]+"-auth-token";
const id = "00000000-0000-4000-8000-000000000001";
const expiry = Math.floor(Date.now()/1000)+3600;
const session = {
  access_token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9."+Buffer.from(JSON.stringify({sub:id,role:"authenticated",exp:expiry})).toString("base64url")+".signature",
  refresh_token:"fixture-only", token_type:"bearer",expires_at:expiry,
  user:{id,aud:"authenticated",role:"authenticated",email:"fixture@example.invalid",app_metadata:{},user_metadata:{}}
};
(async()=>{
 const b=await chromium.launch();
 try {
  const c=await b.newContext({serviceWorkers:"block"}), calls=[];
  await c.route("**/data/words.json",r=>r.fulfill({json:[spell,...vocab.filter(w=>w.id!==spell.id)]}));
  await c.route("https://*.supabase.co/**",async r=>{
    const req=r.request(),u=new URL(req.url());
    const headers={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"};
    if(req.method()==="OPTIONS")return r.fulfill({status:204,headers});
    calls.push({path:u.pathname,method:req.method(),select:u.searchParams.get("select"),archived:u.searchParams.get("archived_at")});
    // Exercise pagination and put the saved word on the second page.
    const from = Number(u.searchParams.get("offset")||req.headers().range?.split("-")[0]||0);
    const json=u.pathname==="/rest/v1/vocabulary_items"
       ? (from===0? Array.from({length:200},(_,i)=>({english:"fixture "+i})) : [{english:" Spell "}])
       : {};
    return r.fulfill({status:200,headers,json});
  });
  const t=await c.newPage();
  t.setDefaultTimeout(10000);
  await t.addInitScript(({key,storageKey,session})=>{
    if(window!==top)return;
    const local={settings:{locale:"ru",theme:"light",difficulty:"easy"},items:[{id:"not-to-import",english:"local only"}],attempts:[]};
    localStorage.setItem(key,JSON.stringify(local));
    localStorage.setItem(storageKey,JSON.stringify(session));
    Math.random=()=>0;
  },{key,storageKey,session});
  await t.goto(base);
  await t.locator("#continueLearningButton").click();
  assert.equal(await t.locator("#wordText").textContent(),"spell");
  await t.waitForFunction(()=>document.querySelector("#cardDictionaryButton").dataset.saved==="true");
  assert(await t.locator("#cardDictionaryButton").isDisabled());
  assert(calls.length>=2);
  assert(calls.every(call=>call.method==="GET"&&call.path==="/rest/v1/vocabulary_items"&&call.select==="english"&&call.archived==="is.null"),JSON.stringify(calls));
  assert.equal(await t.evaluate(key=>JSON.parse(localStorage.getItem(key)).items[0].id,key),"not-to-import");
  console.log("Cloud fixture: pre-existing spell on second page, read-only (English field only), no migration or writes");
 } finally {await b.close();}
})().catch(err=>{console.error(err);process.exit(1)});
