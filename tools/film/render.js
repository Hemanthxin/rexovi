const { chromium } = require('playwright');
const fs=require('fs');
(async()=>{
 const [,,scene,theme='dark',frames='240']=process.argv; const F=+frames;
 const out=`frames-${scene}-${theme}`; fs.mkdirSync(out,{recursive:true});
 const b=await chromium.launch(); const pg=await b.newPage();
 await pg.setContent('<canvas id=c width=1280 height=720></canvas>');
 await pg.addScriptTag({content:'var module={exports:{}};'+fs.readFileSync('scenes.js','utf8')});
 for(let f=0;f<F;f++){
  const d=await pg.evaluate(([s,t,p])=>{const c=document.getElementById('c');const g=c.getContext('2d');S[s](g,1280,720,p,t);return c.toDataURL('image/jpeg',.92).slice(23);},[scene,theme,f/F]);
  fs.writeFileSync(`${out}/${String(f).padStart(4,'0')}.jpg`,Buffer.from(d,'base64'));
 }
 await b.close();
})();
