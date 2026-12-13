const {chromium}=require("../../words-src/node_modules/playwright");
const assert=require("node:assert/strict");
(async()=>{
 const browser=await chromium.launch();
 const page=await browser.newPage({serviceWorkers:"block"});
 const identity="00000000-0000-4000-8000-000000000001";
 const stamp="2026-12-10T12:00:00.000Z";
 const email="owner@example.invalid";
 const jwt="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9."+Buffer.from(JSON.stringify({sub:identity,role:"authenticated",exp:4102444800})).toString("base64url")+".signature";
 const items=[{id:"old-card",russian:"исходное слово",english:"original word",created_at:stamp,updated_at:stamp,archived_at:null}];
 const attempts=Array.from({length:421},(_,i)=>({id:"old-attempt-"+i,vocabulary_item_id:"old-card",direction:"ru-en",difficulty:"easy",answer:"original word",is_correct:true,created_at:stamp}));
 const calls=[];
 await page.route("https://example-qa.supabase.invalid/**", async route=>{
  const request=route.request(), u=new URL(request.url()), method=request.method();
  const cors={"access-control-allow-origin":"*","access-control-allow-headers":"*","access-control-allow-methods":"*"};
  const reply=(json,status=200)=>route.fulfill({status,headers:cors,json});
  calls.push([method,u.pathname]);
  if(method==="OPTIONS")return route.fulfill({status:204,headers:cors});
  if(u.pathname==="/auth/v1/otp"){assert.equal(request.postDataJSON().email,email);return reply({});}
  if(u.pathname==="/auth/v1/verify"){
   assert.equal(request.postDataJSON().token,"654321");
   return reply({access_token:jwt,refresh_token:"fixture-refresh",token_type:"bearer",expires_in:3600,user:{id:identity,email,aud:"authenticated",role:"authenticated",app_metadata:{},user_metadata:{},created_at:stamp}});
  }
  if(u.pathname==="/rest/v1/profiles")return reply({locale:"ru",theme:"light",difficulty:"easy",timezone:"Europe/Moscow"});
  if(u.pathname==="/rest/v1/vocabulary_items"){
   if(method==="GET")return reply(items);
   if(method==="POST"){
    const input=request.postDataJSON();
    assert.equal(input.user_id,identity);
    const fresh={...input,id:"new-card",created_at:stamp,updated_at:stamp,archived_at:null};
    items.unshift(fresh);
    return reply(fresh,201);
   }
  }
  if(u.pathname==="/rest/v1/training_attempts" && method==="GET"){
   assert.equal(u.searchParams.get("user_id"),"eq."+identity);
   const from=Number(u.searchParams.get("offset")||0), limit=Number(u.searchParams.get("limit")||200);
   return reply(attempts.slice(from,from+limit));
  }
  return reply({},404);
 });
 await page.goto(process.env.EF_CLOUD_TEST_BASE || "http://127.0.0.1:4191/?words=words");
 const frame=page.frameLocator("#efWordsFrame");
 await frame.getByRole("textbox",{name:"Email"}).fill(email);
 await frame.getByRole("button",{name:"Получить код"}).click();
 await frame.getByPlaceholder("000000").fill("654321");
 await frame.getByRole("button",{name:"Войти",exact:true}).click();
 await frame.getByText("исходное слово",{exact:true}).waitFor();
 assert.equal(calls.filter(([m,p])=>m==="GET"&&p.endsWith("training_attempts")).length,3);
 await page.getByRole("button",{name:"Открыть меню"}).click();
 await page.locator("#efMenu").getByRole("button",{name:"Статистика",exact:true}).click();
 await frame.getByText("За всё время").waitFor();
 assert.equal(await frame.getByText("421",{exact:true}).count(),2);
 await page.getByRole("button",{name:"Открыть меню"}).click();
 await page.locator("#efMenu").getByRole("button",{name:"Учить",exact:true}).click();
 await page.locator("#cardDictionaryButton").click();
 await page.getByText("Слово и перевод сохранены",{exact:true}).waitFor();
 assert.equal(items.length,2);
 assert.equal(calls.filter(([m])=>m==="POST").length,3);
 await browser.close();
 console.log("Simulated email code sign-in, cloud dictionary, 421 historical attempts across 3 pages and direct save verified");
})().catch(err=>{console.error(err);process.exit(1);});
