import {chromium} from 'playwright';import fs from 'fs';
const at=p=>new URL('../'+p,import.meta.url);let h=fs.readFileSync(at('Oxter.html'),'utf8');h=h.replace(/\}\)\(\);\s*<\/script>/,'window.X={context,HOUSES,T,read:id=>id==="prueLog"?prueLog(C):T[id](C),setC:ms=>{C=context(ms);return C},paras,drawStill,frameLoop};})();</script>');fs.writeFileSync(at('test.html'),h);
const b=await chromium.launch({channel:'chrome',chromiumSandbox:false});const p=await b.newPage({viewport:{width:1600,height:900},timezoneId:'America/Chicago'});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(at('test.html').href+'#at=2026-12-23T20:10');await p.waitForTimeout(800);
console.log(await p.evaluate(()=>{const seen={},bad=[],first={};for(let t=+new Date(2026,11,23,18);t<+new Date(2028,3,1);t+=7*6e4){const c=X.setC(t);for(const u in X.HOUSES){const id=X.HOUSES[u].at(c);if(id){seen[id]=(seen[id]||0)+1;first[id]??=new Date(t).toString().slice(0,21);if(Math.random()<.02){const s=X.paras(X.read(id)[2]);if(/undefined|NaN|['"]/.test(s))bad.push(id)}}else{const s=X.HOUSES[u].dark(c)+X.HOUSES[u].day(c);if(/undefined/.test(s))bad.push(u)}}}
 const words=Object.keys(X.T).reduce((n,k)=>n+X.T[k](X.setC(Date.now())).join(' ').split(/\s+/).length,0);
 return {never:Object.keys(X.T).filter(k=>!seen[k]),bad,words,n:Object.keys(X.T).length,first}}));
console.log(await p.evaluate(()=>{X.setC(+new Date(2026,11,23,20,10));let a=performance.now();for(let i=0;i<5;i++)X.drawStill();const s=(performance.now()-a)/5;const o={still:s};for(const d of [[2026,11,23,20,10],[2027,0,12,20,0]]){X.setC(+new Date(...d));o[d]=X.read('prueLog')[2]}return o}));
// real interaction on the shipped file
await p.goto('about:blank');await p.goto(at('Oxter.html').href+'#at=2026-12-23T19:58:30');await p.waitForTimeout(800);
const J=f=>p.evaluate(f);await p.locator('.spot[data-name="The church clock"]').click();await p.waitForTimeout(900);
await p.click('[data-w="60"]');await p.waitForTimeout(200);console.log('after +1h',await J(()=>[hh.getAttribute('transform'),mh.getAttribute('transform'),loose.hidden]));
const r=await p.locator('#dial').boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2;const m=await J(()=>+mh.getAttribute('transform').match(/[\d.]+/)[0]);const pt=a=>[cx+Math.sin(a*Math.PI/180)*r.width*.36,cy-Math.cos(a*Math.PI/180)*r.width*.36];
await p.mouse.move(...pt(m));await p.mouse.down();for(let i=1;i<=18;i++)await p.mouse.move(...pt(m+i*10));await p.mouse.up();await p.waitForTimeout(200);console.log('drag half turn',m,await J(()=>[hh.getAttribute('transform'),mh.getAttribute('transform')]));
await p.keyboard.press('Escape');await p.waitForTimeout(700);console.log('closed',await J(()=>[room.hidden,document.activeElement.dataset.name]));await p.click('#loose');await p.waitForTimeout(200);console.log('loose',await J(()=>loose.hidden));
await p.locator('.spot[data-name="The end house"]').first().click();await p.waitForTimeout(900);console.log(await J(()=>[room.hidden,said.textContent]));await p.click('#bell');
await p.keyboard.press('Escape');await p.keyboard.press('Tab');console.log(await J(()=>document.activeElement.outerHTML.slice(0,90)));
const fps=await J(()=>new Promise(r=>{let n=0,t=performance.now();const f=()=>{n++;performance.now()-t<2000?requestAnimationFrame(f):r(n/2)};f()}));console.log('raf/s',fps);
await b.close();fs.unlinkSync(at('test.html'));
