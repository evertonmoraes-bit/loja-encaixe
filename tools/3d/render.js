const {chromium}=require('playwright');(async()=>{
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl']});
const p=await b.newPage({viewport:{width:1200,height:900},deviceScaleFactor:1});p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,200))});
await p.goto('http://127.0.0.1:8766/cena.html');await p.waitForFunction('window.pronto',{timeout:30000});
const nomes=process.argv[2]?process.argv[2].split(','):await p.evaluate(()=>window.pronto);
for(const n of nomes){await p.evaluate(x=>window.render(x),n);await p.waitForTimeout(300);await p.screenshot({path:`out/${n}.jpg`,type:'jpeg',quality:88});console.log(n)}
await b.close()})();
