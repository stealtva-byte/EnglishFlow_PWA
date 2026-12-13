const fs=require("node:fs");
const path=require("node:path");
const esbuild=require("esbuild");
const {compile}=require("@tailwindcss/node");
const {Scanner}=require("@tailwindcss/oxide");
const root=__dirname, out=path.join(root,"../words");
(async()=>{
  fs.mkdirSync(out,{recursive:true});
  await esbuild.build({absWorkingDir:root,entryPoints:["src/entry.tsx"],bundle:true,minify:true,legalComments:"linked",outfile:path.join(out,"app.js"),
    platform:"browser",target:["safari16","es2022"],define:{
      "process.env.NODE_ENV":JSON.stringify("production"),
      "process.env.NEXT_PUBLIC_SUPABASE_URL":JSON.stringify(process.env.NEXT_PUBLIC_SUPABASE_URL || ""),
      "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY":JSON.stringify(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "")
    }});
  const base=path.join(root,"src/app");
  const compiler=await compile(fs.readFileSync(path.join(base,"globals.css"),"utf8"),{base,onDependency(){}});
  const scanner=new Scanner({sources:[{base:path.join(root,"src"),pattern:"**/*.{tsx,ts}",negated:false}]});
  fs.writeFileSync(path.join(out,"style.css"),compiler.build(scanner.scan()));
})().catch(err=>{console.error(err);process.exit(1)});
