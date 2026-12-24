import fs from 'fs';const R=p=>fs.readFileSync(new URL(p,import.meta.url));
const F=n=>R(`node_modules/@fontsource/alegreya/files/alegreya-latin-${n}.woff2`).toString('base64');
const s=JSON.parse(R('node_modules/d3-celestial/data/stars.6.json')).features.map(f=>[((f.geometry.coordinates[0]+360)%360).toFixed(2),f.geometry.coordinates[1].toFixed(2),f.properties.mag,Math.round(+f.properties.bv*100)||0]).filter(a=>a[2]<5.4&&a[1]>-34.4).map(a=>a.join()).join(';');
let h=R('src/page.html').toString();const js=['people','sky','village','ui'].map(n=>R(`src/${n}.js`)).join('\n');
const sub={F400:F('400-normal'),F400I:F('400-italic'),F700:F('700-normal'),STARS:s,JS:js};
h=h.replace(/%%(\w+)%%/g,(_,k)=>sub[k]);fs.writeFileSync(new URL('Oxter.html',import.meta.url),h);console.log(h.length,s.split(';').length);
