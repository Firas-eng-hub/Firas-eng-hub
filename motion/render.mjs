// node motion/render.mjs <scene> <outDir> [t1,t2,...]   (needs playwright-core; set PW to its path)
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright-core');const here=path.dirname(fileURLToPath(import.meta.url));
const [,,name,out,ts]=process.argv;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({executablePath:process.env.CHROME||undefined,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});
const p=await b.newPage();p.on('pageerror',e=>console.error(e.message));p.on('console',m=>console.error(m.text()));await p.goto('file://'+here+'/film.html');
const {T,fps}=await p.evaluate(n=>start(n),name);const list=ts?ts.split(',').map(Number):Array.from({length:Math.round(T*fps)},(_,i)=>i/fps);
const t0=Date.now();for(let i=0;i<list.length;i++){const d=await p.evaluate(t=>frame(t),list[i]);fs.writeFileSync(path.join(out,String(i).padStart(4,'0')+'.png'),Buffer.from(d.split(',')[1],'base64'))}
console.log(name,list.length,'frames',(Date.now()-t0)/list.length,'ms/frame');await b.close();
