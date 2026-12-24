import {chromium} from 'playwright';
import {fileURLToPath} from 'url';
const at=p=>new URL('../'+p,import.meta.url);
// usage: node test/shot.mjs 'eve|2026-12-23T20:45' 'read|2026-12-23T21:00|post office|1366x650'
// each is name|datetime|unit?|WxH?
const b=await chromium.launch({channel:'chrome',chromiumSandbox:false});
for(const a of process.argv.slice(2)){const [n,at,u,sz]=a.split('|');const [w,h]=(sz||'1600x900').split('x').map(Number);
 const p=await b.newPage({viewport:{width:w,height:h},timezoneId:'America/Chicago'});p.on('pageerror',e=>console.log(n,'ERR',e.message));p.on('console',m=>m.type()=='error'&&console.log(n,m.text()));
 await p.goto(at('Oxter.html').href+'#at='+at);await p.waitForTimeout(1500);
 if(u){const ok=await p.evaluate(u=>{const e=[...document.querySelectorAll('.spot')].find(b=>b.dataset.name.includes(u)&&b.tabIndex>=0);e&&e.click();return !!e},u);if(!ok)console.log('no',u);await p.waitForTimeout(3500)}
 await p.screenshot({path:fileURLToPath(at(`shots/${n}.jpg`)),type:'jpeg',quality:88});await p.close()}
await b.close();
