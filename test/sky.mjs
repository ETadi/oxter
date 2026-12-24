import fs from 'fs';import * as A from 'astronomy-engine';
process.env.TZ='America/Chicago';
const S=new Function(fs.readFileSync(new URL('../src/sky.js',import.meta.url),'utf8')+';return{sunAt,moonAt,planetAt,LON}')();
const ob=new A.Observer(55.6,S.LON,0);let mx={};
for(let i=0;i<400;i++){const ms=Date.UTC(2026,11,20)+i*864e5*9.137;
 for(const b of ['Sun','Moon','Venus','Mars','Jupiter','Saturn']){const e=A.Equator(b,new Date(ms),ob,true,true),h=A.Horizon(new Date(ms),ob,e.ra,e.dec);
 const m=b=='Sun'?S.sunAt(ms):b=='Moon'?S.moonAt(ms):S.planetAt(b,ms);
 const R=Math.PI/180,c=Math.sin(h.altitude*R)*Math.sin(m.alt*R)+Math.cos(h.altitude*R)*Math.cos(m.alt*R)*Math.cos((h.azimuth-m.az)*R);
 mx[b]=Math.max(mx[b]||0,Math.acos(Math.min(1,c))/R)}}
console.log('LON',S.LON,'max error, degrees, over 10 years',mx);
let best=[0];for(let t=Date.UTC(2026,11,23);t<Date.UTC(2026,11,25);t+=6e4){const m=S.moonAt(t);if(m.elong>best[0])best=[m.elong,new Date(t).toISOString(),m.dist]}console.log(best);
