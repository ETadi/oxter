/* ------------------------------------------------------------------
   THE VILLAGE
------------------------------------------------------------------- */
const W = 1920, HH = 1080;
const cv = document.getElementById('v'), g = cv.getContext('2d');
const still = document.createElement('canvas'), sg = still.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const gs = (x, m, s) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const rgb = (c, a = 1) => `rgba(${c.map(v => Math.round(clamp(v, 0, 255))).join()},${a})`;

/* ---------- time. `wound` is how far you've wound the church clock ---------- */
const FAST = 9;                       // see Walter
const pinned = (location.hash.match(/at=([\dT:\-]+)/) || [])[1];
const base = pinned ? new Date(pinned).getTime() - Date.now() : 0;
let wound = 0;
const nowMs = () => Date.now() + base + wound * 6e4;
const pad = n => String(n).padStart(2, '0');

function context(ms) {
  const d = new Date(ms), t = d.getHours() * 60 + d.getMinutes(), y = d.getFullYear();
  const key = x => `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`;
  const noon = k => new Date(y, d.getMonth(), d.getDate() + k, 12);
  const day = Math.round(Date.UTC(y, d.getMonth(), d.getDate()) / 864e5);
  const c = { ms, d, t, y, day, dow: d.getDay(), sec: d.getSeconds(), md: key(d).slice(5), night: key(new Date(ms - 6 * 36e5)) };
  c.nday = Math.round(Date.parse(c.night) / 864e5);
  const doy = (Date.UTC(y, d.getMonth(), d.getDate()) - Date.UTC(y, 0, 1)) / 864e5;
  c.doy = doy;
  c.snow = doy > 200 ? smooth(312, 330, doy) : 1 - smooth(66, 92, doy);
  c.sunp = sunAt(ms); c.sun = c.sunp.alt; c.moon = moonAt(ms, c.sunp); c.illum = c.moon.illum;
  c.home = key(d) > '2027-01-06' || (key(d) === '2027-01-06' && (t > H(22, 41) || t === H(22, 41) && c.sec > 25));
  c.settled = key(d) >= '2027-01-12'; // give them all time to work it out, separately
  c.kitKnows = key(d) >= '2027-01-01';
  c.babyGrown = key(d) >= '2028-03-01';
  c.lambing = c.night.slice(5) >= '03-25' && c.night.slice(5) <= '04-22';
  c.closest = Math.abs(ms - Date.UTC(2026, 11, 24, 1, 28)) < 30 * 36e5;
  c.clocksChange = noon(0).getTimezoneOffset() !== noon(1).getTimezoneOffset();
  c.jit = k => Math.floor(rng(c.nday * 31 + k * 977)() * 26) - 16;
  const f = { '2026-12-23': 0, '2026-12-24': .3, '2026-12-25': .7, '2026-12-31': 0, '2027-01-06': .5 }[c.night];
  const r = rng(c.nday * 131 + 5)();
  c.flurry = c.snow < .6 ? 0 : f !== undefined ? f : r < .38 ? .25 + r * 2 : 0;
  return c;
}
let C = context(nowMs());

/* ---------- light ---------- */
const SKY = [[-18, '#060a1a', '#0b1330', '#182448'], [-11, '#0c1636', '#1c2c5c', '#3c477c'], [-5, '#1b3060', '#50639a', '#c88f8a'],
  [0, '#456ba4', '#9fb0cd', '#f2b88c'], [7, '#6a9dd2', '#a9c8e6', '#f0e0cf'], [22, '#5b98da', '#9dc5ec', '#dceaf5']].map(r => [r[0], ...r.slice(1).map(hex)]);
const AMB = [[-18, [30, 38, 72]], [-11, [40, 50, 92]], [-5, [82, 90, 136]], [0, [160, 146, 160]], [6, [228, 212, 206]], [18, [250, 250, 252]]];
const ramp = (tab, x) => { let i = 0; while (i < tab.length - 2 && x > tab[i + 1][0]) i++; const a = tab[i], b = tab[i + 1], t = clamp((x - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, k) => mix(v, b[k + 1], t)); };
let amb, skyc, moonlit, hz = 0;
function setLight() {
  const m = C.moon; moonlit = Math.pow(C.illum, 1.6) * smooth(-2, 22, m.alt) * smooth(2, -9, C.sun) * (1 - .45 * C.flurry);
  amb = ramp(AMB, C.sun)[0].map((v, i) => v + [66, 82, 104][i] * moonlit);
  skyc = ramp(SKY, C.sun).map((c, i) => c.map((v, k) => v + [[8, 14, 26], [14, 22, 38], [20, 28, 40]][i][k] * moonlit));
  if (C.flurry) skyc = skyc.map(c => mix(c, mix(skyc[2], [120, 126, 146].map(v => v * amb[1] / 255), .5), C.flurry * .5));
}
const L = (c, a = 1) => { if (typeof c === 'string') c = hex(c); return rgb(mix(c.map((v, i) => v * amb[i] / 255), skyc[2], hz), a); };

/* ---------- sky projection: looking south-east, up over the hill ---------- */
const AZ = 140, ALT = 26, K = 600, SX = 960, SY = 430;
function project(az, alt) {
  const a = (az - AZ) * RAD, h = alt * RAD, h0 = ALT * RAD, cc = sin(h0) * sin(h) + cos(h0) * cos(h) * cos(a);
  if (cc < -.35) return null; const k = 2 * K / (1 + cc);
  return [SX + k * cos(h) * sin(a), SY - k * (cos(h0) * sin(h) - sin(h0) * cos(h) * cos(a))];
}

/* ---------- ground ---------- */
const G = {
  far: x => 588 - 46 * gs(x, 520, 230) - 62 * gs(x, 1130, 200) - 30 * gs(x, 1700, 240) - 24 * gs(x, -200, 250) + 6 * sin(x / 47) + 4 * sin(x / 19),
  hill: x => 660 - 74 * gs(x, 190, 270) - 78 * gs(x, 1390, 260) - 20 * gs(x, 2150, 260) + 3 * sin(x / 60),
  a: x => 752 - 52 * gs(x, 800, 270) + 4 * sin(x / 80),
  b: x => 832 - 12 * gs(x, 1130, 260) - 10 * gs(x, 300, 200) + 3 * sin(x / 70),
  c: x => 906 - 12 * gs(x, 1700, 200) + 3 * sin(x / 90),
  bank: x => 984 + 7 * sin(x / 130) + 3 * sin(x / 41),
};
const SNOW = hex('#eef3fb');
function turf(k) { // colour of the ground without snow, through the year
  const d = C.doy, green = hex(['#7d9a68', '#86a266', '#8fa868', '#7a9a5c'][k]), gold = hex(['#a89a68', '#b0a06a', '#b3a56c', '#9a9058'][k]), brown = hex(['#8a8468', '#8c8262', '#8a7f5e', '#7c7455'][k]);
  const s = smooth(85, 130, d) * (1 - smooth(225, 290, d)), au = smooth(215, 250, d) * (1 - smooth(275, 305, d));
  return mix(mix(brown, green, s), gold, au * .8);
}
const ground = k => mix(turf(k), SNOW, C.snow);

function band(c, f, fill, x0, x1, bottom = 1300) {
  c.beginPath(); c.moveTo(x0, bottom); for (let x = x0; x <= x1; x += 8) c.lineTo(x, f(x)); c.lineTo(x1, bottom); c.closePath(); c.fillStyle = fill; c.fill();
}

/* ---------- things that stand on it ---------- */
function pine(c, x, y, h, seed) {
  const r = rng(seed), w = h * .42, n = 5, dark = mix(hex('#2f4a44'), hex('#3c5a4c'), r());
  c.fillStyle = L('#4a3b34'); c.fillRect(x - h * .025, y - h * .12, h * .05, h * .12);
  for (let i = 0; i < n; i++) {
    const y0 = y - h * .08 - h * .78 * i / n, ww = w * (1 - i / (n + .6)), top = y0 - h * .34, d = ww * .16;
    c.fillStyle = L(mix(dark, [20, 30, 40], (1 - i / n) * .25)); c.beginPath(); c.moveTo(x, top);
    c.lineTo(x + ww * .5, y0 - d * r()); c.lineTo(x + ww * .28, y0 + d * .3); c.lineTo(x + ww * .08, y0 + d); c.lineTo(x - ww * .2, y0 + d * .4); c.lineTo(x - ww * .5, y0 - d * r()); c.closePath(); c.fill();
    if (C.snow > .05) { c.fillStyle = L(SNOW, C.snow * .92); c.beginPath(); c.moveTo(x, top); c.lineTo(x + ww * .43, y0 - d * .9); c.quadraticCurveTo(x + ww * .2, y0 - d * 2.2, x + ww * .06, y0 - d * .8); c.quadraticCurveTo(x - ww * .16, y0 - d * 2.6, x - ww * .4, y0 - d * .7); c.closePath(); c.fill(); }
  }
}
function bare(c, x, y, h, seed) {
  const r = rng(seed), leaf = smooth(110, 140, C.doy) * (1 - smooth(280, 312, C.doy)), tips = [];
  const go = (x, y, a, l, w) => {
    const x2 = x + cos(a) * l, y2 = y + sin(a) * l; c.strokeStyle = L('#4d4244'); c.lineWidth = w; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke();
    if (C.snow > .2 && w > 1.1) { c.strokeStyle = L(SNOW, C.snow); c.lineWidth = w * .42; c.beginPath(); c.moveTo(x, y - w * .42); c.lineTo(x2, y2 - w * .42); c.stroke(); }
    if (l < h * .07) return tips.push([x2, y2]);
    const n = r() < .35 ? 3 : 2; for (let i = 0; i < n; i++) go(x2, y2, a + (i - (n - 1) / 2) * (.55 + r() * .35) + (r() - .5) * .25, l * (.66 + r() * .14), w * .66);
  };
  go(x, y, -Math.PI / 2 + .05, h * .3, h * .05);
  if (leaf > .02) { const col = mix(hex('#7f9c58'), hex('#c08a45'), smooth(245, 285, C.doy)); for (const [a, b] of tips) { c.fillStyle = L(mix(col, [40, 60, 40], r() * .3), .8 * leaf); c.beginPath(); c.arc(a, b, h * (.03 + r() * .035), 0, 7); c.fill(); } }
}
function softShadow(c, x, y, pts) { // the light is behind the village, so shadows come towards you. pts: [along, back, height]
  const src = C.sun > -1 ? { az: C.sunp.az, alt: C.sun, k: .26 * smooth(-1, 6, C.sun) * (1 - .8 * C.flurry) } : { az: C.moon.az, alt: C.moon.alt, k: .46 * moonlit };
  if (src.k < .02 || Math.cos((src.az - AZ) * RAD) < .05) return;
  const side = clamp(Math.tan((AZ - src.az) * RAD), -1.2, 1.2), len = clamp(1 / Math.tan(Math.max(9, src.alt) * RAD), .5, 1.9) * .36;
  c.save(); c.fillStyle = rgb([14, 24, 66], src.k * (.4 + .6 * C.snow)); c.filter = `blur(${2.2 * S * shot.z * dpr}px)`; c.beginPath();
  pts.forEach(([a, b, h], i) => { const X = x + a + side * h * len * 1.5, Y = y - b + h * len; i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); c.fill(); c.restore();
}

/* ---------- houses ----------
   Local units: x right from the gable's near corner, y up from the ground.
   A gable end faces you; the long side runs away to the right (or left if flipped). */
const D = .14;
const win = (u, f, x, y, w, h, o = {}) => ({ u, f, x, y, w, h, ...o });
const houses = [
  { id: 'gil', tier: 'hill', x: 150, s: .6, gw: 92, L: 150, h: 62, rh: 52, wall: '#cfc8bb', roof: '#59606b', chim: [.25], door: ['s', 62], win: [win('gil', 'g', 34, 22, 22, 26), win('gil', 's', 24, 24, 20, 22), win('', 's', 104, 24, 20, 22)] },
  { id: 'barn', tier: 'hill', x: 312, s: .55, gw: 90, L: 120, h: 50, rh: 44, wall: '#8d6a58', roof: '#6b5550', chim: [], door: null, win: [win('barn', 'g', 26, 0, 36, 40, { barn: 1 })] },
  { id: 'prue', tier: 'hill', x: 1300, s: .6, gw: 88, L: 104, h: 62, rh: 54, wall: '#d8d3cb', roof: '#4f5a6a', chim: [.75], door: ['s', 70], win: [win('prue', 'g', 32, 20, 24, 28), win('prue', 's', 20, 22, 24, 26)] },
  { id: 'manse', tier: 'a', up: 36, x: 528, s: .84, gw: 104, L: 118, h: 92, rh: 60, wall: '#b9b3ae', roof: '#4c5563', chim: [.12, .9], door: ['s', 50], win: [win('manse', 'g', 18, 18, 24, 32), win('manse', 'g', 62, 18, 24, 32), win('manse', 'g', 40, 72, 22, 28), win('', 's', 14, 56, 20, 26), win('', 's', 82, 56, 20, 26), win('manse', 's', 14, 14, 20, 28)] },
  { id: 'walter', tier: 'a', x: 1165, s: .8, gw: 90, L: 96, h: 64, rh: 58, wall: '#c9b391', roof: '#5d5a62', chim: [.8], door: ['s', 58], win: [win('walter', 'g', 32, 20, 26, 28), win('walter', 's', 18, 22, 22, 26), win('', 'g', 37, 72, 16, 18)] },
  { id: 'post', tier: 'b', x: 1016, s: .9, gw: 100, L: 88, h: 74, rh: 58, wall: '#c98d78', roof: '#56505c', chim: [.2], door: ['g', 12], win: [win('post', 'g', 46, 14, 42, 32, { shop: 1 }), win('post', 'g', 39, 78, 20, 22), win('post', 's', 20, 26, 24, 28), win('', 's', 56, 26, 20, 28)] },
  { id: 'pub', tier: 'b', x: 560, s: 1.02, gw: 116, L: 150, h: 84, rh: 64, wall: '#e3dccf', roof: '#5b4f52', chim: [.1, .85], door: ['s', 64], sign: 1, win: [win('pub', 'g', 16, 14, 32, 34), win('pub', 'g', 66, 14, 32, 34), win('', 'g', 46, 76, 22, 26), win('pub', 's', 18, 16, 32, 32), win('pub', 's', 96, 16, 32, 32)] },
  { id: 'bakery', tier: 'b', x: 292, s: .98, gw: 108, L: 112, h: 86, rh: 66, wall: '#d9c08e', roof: '#6a5650', chim: [.5], door: ['g', 74], win: [win('bakery', 'g', 14, 12, 48, 36, { shop: 1 }), win('bakery', 's', 22, 50, 26, 26), win('bakery', 's', 68, 50, 26, 26), win('kit', 'g', 43, 90, 22, 26)] },
  { id: 'teale', tier: 'b', x: 1440, s: .92, gw: 96, L: 100, h: 72, rh: 62, wall: '#b8c4c6', roof: '#515764', chim: [.7], door: ['s', 60], win: [win('teale', 'g', 34, 78, 24, 26), win('teale', 'g', 32, 16, 28, 30), win('', 's', 18, 24, 24, 26)] },
  { id: 'denny', tier: 'c', x: 120, s: 1.08, gw: 96, L: 96, h: 66, rh: 60, wall: '#a9b5a3', roof: '#54565e', chim: [.6], door: ['s', 62], win: [win('denny', 'g', 32, 18, 30, 30), win('denny', 's', 18, 22, 26, 28)] },
  { id: 'pirie', tier: 'b', x: 838, s: .92, gw: 92, L: 88, h: 78, rh: 60, wall: '#9fb0c4', roof: '#4f4f5c', chim: [.3], door: ['s', 54], win: [win('pirie', 'g', 30, 18, 30, 34, { piano: 1 }), win('pirie', 'g', 35, 80, 20, 22), win('', 's', 16, 28, 22, 26)] },
  { id: 'laidlaw', tier: 'c', x: 1172, s: 1.02, wide: 1, gw: 224, L: 0, h: 82, rh: 58, wall: '#ddd2c4', roof: '#5a5460', chim: [.5], win: [win('agnes', 'g', 18, 20, 32, 34, { plant: 1 }), win('agnes', 'g', 22, 104 - 45, 24, 18), win('rhoda', 'g', 174, 20, 32, 34, { plant: 1 }), win('rhoda', 'g', 178, 59, 24, 18)], doors: [66, 138] },
  { id: 'una', tier: 'c', x: 1625, s: 1.08, gw: 112, L: 104, h: 84, rh: 68, wall: '#e6e0d6', roof: '#4d5a68', chim: [.82], door: ['g', 14], win: [win('una', 'g', 52, 16, 40, 36, { sill: 1 }), win('lamp', 'g', 42, 86, 26, 30), win('una', 's', 20, 20, 30, 32), win('', 's', 66, 54, 20, 20)] },
];
const TOWER = { x: 742, w: 62, top: 482, s: 1 };
const CLK = { x: TOWER.x + 31, y: 540, r: 22 };

const windows = []; // world positions for light, glow and touch
function place(h) {
  const y = G[h.tier](h.x + (h.gw + h.L) * h.s * .4) + 5 * h.s - (h.up || 0); h.y = y;
  for (const w of h.win) {
    const lx = (w.f === 'g' ? 0 : h.gw) + w.x, ly = w.y + (w.f === 's' ? (w.x + w.w / 2) * D : 0);
    w.house = h; w.wx = h.x + (lx + w.w / 2) * h.s; w.wy = y - (ly + w.h / 2) * h.s; w.ww = w.w * h.s; w.wh = w.h * h.s; w.glow = 0; windows.push(w);
  }
}
houses.forEach(place);
windows.push({ u: 'church', church: 1, wx: 858, wy: 668, ww: 20, wh: 44, glow: 0 }, { u: 'church', church: 1, wx: 902, wy: 664, ww: 20, wh: 44, glow: 0 }, { u: 'church', church: 1, wx: 946, wy: 660, ww: 20, wh: 44, glow: 0 },
  { u: 'tower', church: 1, wx: CLK.x, wy: 590, ww: 14, wh: 26, glow: 0 }, { u: 'dome', dome: 1, wx: 1500, wy: 0, ww: 15, wh: 26, glow: 0 });
const DOME = { x: 1500, y: G.hill(1500) + 3 }; windows[windows.length - 1].wy = DOME.y - 27;

const local = (c, h, f) => { c.translate(h.x, h.y); c.scale(h.s, -h.s); if (f === 's') c.transform(1, D, 0, 1, h.gw, 0); };
const poly = (c, p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); };

function stones(c, x, y, w, h, wall, seed) {
  const r = rng(seed); for (let i = 0; i < w * h / 130; i++) { c.fillStyle = L(mix(wall, r() < .5 ? [70, 60, 70] : [255, 250, 240], .10 + r() * .14)); c.fillRect(x + r() * (w - 9), y + r() * (h - 5), 4 + r() * 7, 2 + r() * 3); }
}
function drawHouse(c, h, i) {
  const wall = hex(h.wall), roof = hex(h.roof), { gw, L: ln, rh } = h, hh = h.h, ov = 7, sn = C.snow;
  softShadow(c, h.x, h.y - 1, (h.wide ? [[0, 2, 0], [0, 0, hh], [14, 0, hh + rh], [gw - 14, 0, hh + rh], [gw, 0, hh], [gw, 2, 0]] : [[0, 2, 0], [0, 0, hh], [gw / 2, 0, hh + rh], [gw / 2 + ln, ln * D, hh + rh], [gw + ln, ln * D, hh], [gw + ln, ln * D + 2, 0], [gw, 2, 0]]).map(q => q.map(v => v * h.s)));
  c.save(); local(c, h, 'g');
  if (h.wide) { // the Laidlaws: one roof, two front doors
    c.fillStyle = L(wall); c.fillRect(0, 0, gw, hh); stones(c, 0, 0, gw, hh, wall, i + 9);
    c.fillStyle = L(mix(wall, [80, 60, 70], .25)); c.fillRect(gw / 2 - 1, 0, 2, hh);
    c.fillStyle = L(roof); poly(c, [[-ov, hh - 4], [gw + ov, hh - 4], [gw - 14, hh + rh], [14, hh + rh]]); c.fill();
    if (sn > .02) { const b = lerp(rh, 3, sn); c.fillStyle = L(SNOW); c.beginPath(); c.moveTo(-ov + 21 * (b / rh), hh - 4 + b); for (let x = 0; x <= 24; x++) { const u = x / 24; c.lineTo(lerp(-ov + 21 * b / rh, gw + ov - 21 * b / rh, u), hh - 4 + b + sin(x * 1.7) * 1.6 - (x % 3 ? 0 : 2)); } c.lineTo(gw - 12, hh + rh + 4); c.lineTo(12, hh + rh + 4); c.closePath(); c.fill(); }
    h.doors.forEach((x, k) => door(c, x, 20, 42, k ? '#7a3f46' : '#3f5a7a'));
  } else {
    const a = [gw / 2, hh + rh], up = ln * D, sideWall = mix(wall, [60, 66, 100], .26);
    c.fillStyle = L(sideWall); poly(c, [[gw, 0], [gw + ln, up], [gw + ln, hh + up], [gw, hh]]); c.fill();
    c.save(); c.transform(1, D, 0, 1, gw, 0); stones(c, 0, 0, ln, hh - 4, sideWall, i + 3); if (h.door && h.door[0] === 's') door(c, h.door[1], 20, 42, ['#7a3f46', '#3f5a7a', '#4a6a52', '#8a6a3a'][i % 4]); c.restore();
    const g1 = c.createLinearGradient(0, 0, 0, hh); g1.addColorStop(0, L(mix(wall, [90, 90, 120], .16))); g1.addColorStop(1, L(wall));
    c.fillStyle = g1; poly(c, [[0, 0], [gw, 0], [gw, hh], a, [0, hh]]); c.fill(); stones(c, 0, 0, gw, hh, wall, i + 5);
    if (h.door && h.door[0] === 'g') door(c, h.door[1], 22, 44, h.id === 'una' ? '#3f5a7a' : '#7a3f46');
    // roof: far slope is hidden, near slope runs away with the long wall
    c.fillStyle = L(roof); poly(c, [a, [a[0] + ln + 3, a[1] + up], [gw + ln + ov, hh + up - ov], [gw + ov, hh - ov]]); c.fill();
    if (sn > .02) {
      const b = lerp(1, .07, sn), P = (u, v) => [lerp(gw + ov, a[0], v) + u * (ln), lerp(hh - ov, a[1], v) + u * up];
      c.fillStyle = L(mix(SNOW, [150, 170, 215], .16)); c.beginPath(); c.moveTo(...P(0, b)); for (let k = 0; k <= 22; k++) { const q = P(k / 22, b + (k % 3 ? .018 : -.03) * sn + .012 * sin(k * 2.1)); c.lineTo(q[0], q[1]); } const q = P(1, 1); c.lineTo(q[0] + 3, q[1] + 4 * sn); c.lineTo(a[0], a[1] + 4 * sn); c.closePath(); c.fill();
    }
    c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = 6; c.strokeStyle = L(mix(roof, [30, 30, 40], .3)); c.beginPath(); c.moveTo(-ov, hh - ov - 1); c.lineTo(...a); c.lineTo(gw + ov, hh - ov - 1); c.stroke();
    if (sn > .02) { c.lineWidth = 6.5 * sn; c.strokeStyle = L(SNOW, sn); c.beginPath(); c.moveTo(-ov, hh - ov + 3); c.lineTo(a[0], a[1] + 4); c.lineTo(gw + ov, hh - ov + 3); c.stroke(); }
  }
  if (!h.wide && sn > .3) { c.lineWidth = 1.6; c.strokeStyle = L([96, 116, 172], .55); c.beginPath(); c.moveTo(gw / 2 + 4, hh + rh + 4); c.lineTo(gw / 2 + ln + 3, hh + rh + ln * D + 4); c.lineTo(gw + ln + ov, hh + ln * D - ov + 6); c.stroke(); }
  for (const u of h.chim) {
    const bx = h.wide ? gw / 2 - 9 : gw / 2 + u * ln - 8, by = hh + rh + (h.wide ? 0 : u * ln * D) - 8;
    c.fillStyle = L('#7d6a66'); c.fillRect(bx, by, 17, 26); c.fillStyle = L('#5e4f50'); c.fillRect(bx + 11, by, 6, 26); c.fillStyle = L('#93604c'); c.fillRect(bx + 3, by + 26, 4, 6); c.fillRect(bx + 10, by + 26, 4, 6);
    if (sn > .1) { c.fillStyle = L(SNOW, sn); c.fillRect(bx - 1, by + 24, 19, 3.5); }
    h.smoke = [h.x + (bx + 8) * h.s, h.y - (by + 32) * h.s];
  }
  if (h.sign) { c.fillStyle = L('#3b3230'); c.fillRect(-20, 62, 22, 2); c.fillStyle = L('#6b3a35'); c.fillRect(-21, 40, 19, 20); c.fillStyle = L('#ecd9a8'); c.beginPath(); c.ellipse(-12, 48, 5, 3.6, 0, 0, 7); c.arc(-7.5, 52, 2.2, 0, 7); c.fill(); }
  c.restore();
  for (const w of h.win) { c.save(); local(c, h, w.f); frame(c, w, w.x, w.y, w.w, w.h); c.restore(); }
  if (C.snow > .3) { const f = u => { const X = u * (gw + ln); return h.y - (X > gw ? (X - gw) * D * h.s : 0); }; c.fillStyle = L(mix(SNOW, [150, 170, 215], .1), C.snow); c.beginPath(); for (let k = 0; k <= 24; k++) c.lineTo(h.x - 3 + k / 24 * ((gw + ln) * h.s + 6), f(k / 24) - (1.5 + 2.5 * Math.abs(sin(k * 1.3 + i))) * h.s); for (let k = 24; k >= 0; k--) c.lineTo(h.x - 3 + k / 24 * ((gw + ln) * h.s + 6), f(k / 24) + 1); c.closePath(); c.fill(); }
}
function door(c, x, w, h, col) { c.fillStyle = L('#efe9df'); c.fillRect(x - 2, 0, w + 4, h + 3); c.fillStyle = L(col); c.fillRect(x, 0, w, h); c.fillStyle = L(mix(hex(col), [20, 20, 30], .3)); c.fillRect(x + 3, 4, w - 6, h * .4); c.fillRect(x + 3, h * .52, w - 6, h * .38); c.fillStyle = L('#d9b65c'); c.fillRect(x + w - 4, h * .47, 2, 2); }
function frame(c, w, x, y, ww, hh) {
  if (w.barn) { c.fillStyle = L('#3d2c28'); c.fillRect(x, y, ww, hh); return; }
  c.fillStyle = L('#f2ede4'); c.fillRect(x - 2.5, y - 2.5, ww + 5, hh + 5); c.fillStyle = L(mix([44, 54, 82], skyc[1], .35)); c.fillRect(x, y, ww, hh);
  c.fillStyle = L([200, 215, 240], .14); poly(c, [[x, y + hh], [x + ww * .5, y + hh], [x + ww * .15, y], [x, y]]); c.fill();
  c.fillStyle = L('#f2ede4'); bars(c, w, x, y, ww, hh);
  if (C.snow > .2) { c.fillStyle = L(SNOW, C.snow); c.fillRect(x - 4, y - 4.5, ww + 8, 3.5); }
}
function bars(c, w, x, y, ww, hh) { const n = w.shop ? 3 : 2; for (let i = 1; i < n; i++) c.fillRect(x + ww * i / n - .8, y, 1.6, hh); c.fillRect(x, y + hh * (w.shop ? .7 : .5) - .8, ww, 1.6); }

function church(c) {
  const y = 712, x = TOWER.x, w = TOWER.w, st = hex('#aaa39d'), dk = mix(st, [60, 66, 100], .3), sn = C.snow, top = TOWER.top;
  softShadow(c, x, y - 2, [[0, 0, 0], [0, 0, 200], [w / 2, 0, 260], [w, 0, 200], [w, 0, 140], [236, 8, 140], [248, 10, 80], [248, 12, 0], [w, 0, 0]]);
  // nave
  c.fillStyle = L(dk); poly(c, [[x + w - 4, y], [990, y - 12], [990, y - 92], [x + w - 4, y - 82]]); c.fill();
  c.save(); c.translate(x + w, y); c.transform(1, -.06, 0, -1, 0, 0); stones(c, 0, 0, 180, 80, dk, 77); c.restore();
  c.fillStyle = L('#4f5665'); poly(c, [[x + w - 4, y - 80], [998, y - 89], [978, y - 150], [x + w - 4, y - 140]]); c.fill();
  if (sn > .02) { c.fillStyle = L(mix(SNOW, [150, 170, 215], .14), 1); const b = lerp(58, 6, sn); poly(c, [[x + w - 4, y - 80 - b], [996 - b * .3, y - 89 - b], [976, y - 153], [x + w - 4, y - 143]]); c.fill(); }
  for (const q of windows) if (q.u === 'church') lancet(c, q, L('#d8d2c8'), L([44, 54, 82]));
  // tower
  const tg = c.createLinearGradient(x, 0, x + w, 0); tg.addColorStop(0, L(mix(st, [255, 250, 240], .08))); tg.addColorStop(.72, L(st)); tg.addColorStop(.74, L(dk)); tg.addColorStop(1, L(dk));
  c.fillStyle = tg; c.fillRect(x, top, w, y - top); c.save(); c.translate(x, y); c.scale(1, -1); stones(c, 0, 0, w, y - top - 4, st, 78); c.restore();
  c.fillStyle = L(mix(st, [60, 60, 80], .3)); c.fillRect(x - 3, top + 96, w + 6, 4); c.fillRect(x - 4, top - 3, w + 8, 6);
  for (let i = 0; i < 4; i++) { c.fillStyle = L(st); c.fillRect(x - 3 + i * 19.6, top - 14, 11, 13); if (sn > .1) { c.fillStyle = L(SNOW, sn); c.fillRect(x - 4 + i * 19.6, top - 17, 13, 4); } }
  c.fillStyle = L('#4f5665'); poly(c, [[x + 8, top - 4], [x + w - 8, top - 4], [x + w / 2, top - 62]]); c.fill(); if (sn > .02) { c.fillStyle = L(SNOW, sn); poly(c, [[x + 13, top - 14], [x + w / 2 - 3, top - 12], [x + w / 2, top - 63]]); c.fill(); }
  c.strokeStyle = L('#3a3a44'); c.lineWidth = 2; c.beginPath(); c.moveTo(x + w / 2, top - 60); c.lineTo(x + w / 2, top - 82); c.moveTo(x + w / 2 - 9, top - 74); c.lineTo(x + w / 2 + 10, top - 74); c.stroke();
  lancet(c, windows.find(q => q.u === 'tower'), L('#8d8782'), L([34, 40, 62]));
  c.fillStyle = L('#5a463c'); c.beginPath(); c.moveTo(x + 20, y); c.lineTo(x + 20, y - 30); c.quadraticCurveTo(x + 31, y - 46, x + 42, y - 30); c.lineTo(x + 42, y); c.fill();
  
}
const arch = (c, q, e) => { const x = q.wx - q.ww / 2 - e, y = q.wy + q.wh / 2 + e, w = q.ww + 2 * e, h = q.wh + 2 * e; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - h * .62); c.quadraticCurveTo(x + w * .08, y - h * .88, x + w / 2, y - h); c.quadraticCurveTo(x + w * .92, y - h * .88, x + w, y - h * .62); c.lineTo(x + w, y); c.closePath(); };
function lancet(c, q, a, b) { arch(c, q, 2.5); c.fillStyle = a; c.fill(); arch(c, q, 0); c.fillStyle = b; c.fill(); }

function domeShed(c) {
  const { x, y } = DOME, r = 27; softShadow(c, x, y - 1, [[-24, 0, 0], [-26, 0, 36], [-14, 0, 58], [14, 0, 58], [26, 0, 36], [24, 0, 0]]);
  c.fillStyle = L('#8f7a66'); c.fillRect(x - 24, y - 34, 48, 36); c.fillStyle = L('#6f5d50'); for (let i = 0; i < 6; i++) c.fillRect(x - 24 + i * 8.4, y - 34, 1.2, 36);
  c.fillStyle = L('#c3c9d2'); c.beginPath(); c.arc(x, y - 34, r, Math.PI, 0); c.fill();
  const open = HOUSES.dome.at(C); c.save(); c.beginPath(); c.arc(x, y - 34, r, Math.PI, 0); c.clip();
  if (open) { c.fillStyle = '#1b0c14'; poly(c, [[x - 12, y - 32], [x + 2, y - 32], [x - 4, y - 64], [x - 16, y - 64]]); c.fill(); }
  if (C.snow > .02) { c.fillStyle = L(SNOW, C.snow); c.beginPath(); c.ellipse(x + (open ? 12 : 2), y - 60, open ? 13 : 24, 12, open ? .5 : 0, 0, 7); c.fill(); } c.restore();
  if (open) { c.strokeStyle = L('#e4e6ea'); c.lineWidth = 5; c.beginPath(); c.moveTo(x - 4, y - 44); c.lineTo(x - 13, y - 66); c.stroke(); }
}
function wallLine(c, x0, x1, f, seed) { const r = rng(seed); for (let x = x0; x < x1; x += 7 + r() * 5) { const y = f(x), h = 9 + r() * 3; c.fillStyle = L(mix(hex('#8b8784'), [60, 60, 80], r() * .5)); c.fillRect(x, y - h, 11, h + 2); if (C.snow > .1) { c.fillStyle = L(SNOW, C.snow); c.fillRect(x - .5, y - h - 3, 12, 4.5); } } }
function sheep(c, x, y, s) { c.fillStyle = L('#3a3436'); c.fillRect(x - 6 * s, y - 6 * s, 2 * s, 6 * s); c.fillRect(x + 4 * s, y - 6 * s, 2 * s, 6 * s); c.fillStyle = L('#f0ebe0'); c.beginPath(); c.ellipse(x, y - 9 * s, 10 * s, 6 * s, 0, 0, 7); c.fill(); c.fillStyle = L('#3a3436'); c.beginPath(); c.ellipse(x + 10 * s, y - 9 * s, 3.4 * s, 4 * s, .4, 0, 7); c.fill(); }

const UNA = houses.find(h => h.id === 'una'), DOORX = UNA.x + 25 * UNA.s, STOPX = 1452, ROAD = 948;
function garden(c) {
  // path from door to gate
  const y0 = UNA.y + 1, col = C.snow > .5 ? L('#a7adba') : L('#c9bda4');
  c.fillStyle = col; poly(c, [[DOORX - 10, y0], [DOORX + 12, y0], [DOORX - 6, 934], [DOORX - 38, 934]]); c.fill();
  c.fillStyle = C.snow > .5 ? L('#d9e0ee') : L('#a89c84'); for (let i = 0; i < 6; i++) { const t = i / 6 + .05, x = lerp(DOORX, DOORX - 22, t) + (i % 2 ? 4 : -4), y = lerp(y0, 934, t); c.beginPath(); c.ellipse(x, y, 2.2 + t, 1.5 + t * .6, .3, 0, 7); c.fill(); }
  wallLine(c, 1560, DOORX - 50, () => 934, 4); wallLine(c, DOORX + 2, 1960, x => 934 - (x - 1660) * .01, 5);
  c.fillStyle = L('#ece6da'); for (let i = 0; i < 4; i++) c.fillRect(DOORX - 44 - i * 6, 917 + i * 1.2, 3, 19); c.fillRect(DOORX - 64, 922, 22, 2.4); c.fillRect(DOORX - 64, 930, 22, 2.4);
  if (C.doy > 135 && C.doy < 285) { sheep(c, 1862, 922, 1.15); sheep(c, 1892, 914, 1); }
}
function shelter(c) {
  const x = STOPX - 26, y = 930; c.fillStyle = L('#5c6f66'); c.fillRect(x, y - 44, 4, 46); c.fillRect(x + 52, y - 44, 4, 46); c.fillStyle = L('#7d9086'); c.fillRect(x + 4, y - 40, 48, 34); c.fillStyle = L('#4a5a54'); c.fillRect(x + 6, y - 13, 44, 4); c.fillStyle = L('#3f4e49'); poly(c, [[x - 6, y - 42], [x + 62, y - 42], [x + 56, y - 52], [x, y - 52]]); c.fill();
  if (C.snow > .1) { c.fillStyle = L(SNOW, C.snow); c.beginPath(); c.moveTo(x - 6, y - 49); c.quadraticCurveTo(x + 28, y - 62, x + 62, y - 49); c.closePath(); c.fill(); }
  c.fillStyle = L('#444'); c.fillRect(x - 20, y - 48, 2.4, 50); c.fillStyle = L('#c9b04e'); c.fillRect(x - 27, y - 58, 16, 12);
}
function bridge(c) {
  c.fillStyle = L('#928c88'); c.beginPath(); c.moveTo(-60, 960); c.quadraticCurveTo(20, 930, 96, 962); c.lineTo(108, 1012); c.lineTo(74, 1012); c.quadraticCurveTo(20, 958, -34, 1012); c.lineTo(-60, 1012); c.closePath(); c.fill();
  wallLine(c, -400, 100, x => 962 - 16 * gs(x, 16, 50), 8);
}

/* ---------- the still layer: sky and land, redrawn when the minute or the view changes ---------- */
let S = 1, vw = 0, vh = 0, dpr = 1;
const cam = { x: 960, y: 540, z: 1 }, goal = { x: 960, y: 540, z: 1 }, shot = { x: 0, y: 0, z: 0, key: '' };
const scr = (x, y, k = cam) => [(x - k.x) * S * k.z + vw / 2, (y - k.y) * S * k.z + vh / 2];
const useCam = (c, k) => c.setTransform(S * k.z * dpr, 0, 0, S * k.z * dpr, (vw / 2 - k.x * S * k.z) * dpr, (vh / 2 - k.y * S * k.z) * dpr);

const STAR = STARS.split(';').map(s => s.split(',').map(Number)); // ra, dec, mag, bv (x100)
const starCol = b => b < 0 ? '190,210,255' : b < 40 ? '220,230,255' : b < 80 ? '255,248,235' : b < 120 ? '255,225,190' : '255,200,150';
const MILKY = (() => { const r = rng(42), o = [], ga = 192.859, gd = 27.128 * RAD; // points scattered along the galaxy, turned into ra and dec
  for (let i = 0; i < 2600; i++) { const l = r() * 360, n = (r() + r() + r() + r() - 2), w = 5 + 5 * gs(Math.min(l, 360 - l), 0, 60), b = n * w * RAD, L2 = (122.932 - l) * RAD;
    const dec = Math.asin(sin(gd) * sin(b) + cos(gd) * cos(b) * cos(L2)), ra = ga + atan2(cos(b) * sin(L2), cos(gd) * sin(b) - sin(gd) * cos(b) * cos(L2)) / RAD;
    o.push([mod(ra, 360), dec / RAD, 5 + r() * 16, .35 + .65 * gs(Math.min(l, 360 - l), 0, 90)]); } return o; })();
let bright = [];

function moonSprite(R, m) { // the lit part, with the seas roughly where they are
  const n = Math.ceil(R * 2 + 4), o = document.createElement('canvas'); o.width = o.height = n; const c = o.getContext('2d'), im = c.createImageData(n, n), p = im.data;
  const seas = [[-.32,-.38,.26],[.22,-.42,.17],[.36,-.16,.2],[.68,-.28,.11],[-.62,-.02,.27],[-.5,.3,.16],[-.22,.32,.17],[.58,.08,.17],[.42,.2,.11],[-.05,-.72,.12],[-.45,-.12,.2]];
  const ph = m.elong * RAD, r = rng(7), cr = Array.from({ length: 26 }, () => [r() * 1.6 - .8, r() * 1.6 - .8, .02 + r() * .05]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + .5 - n / 2) / R, y = (j + .5 - n / 2) / R, d = Math.hypot(x, y), a = clamp((1 - d) * R + .5); if (!a) continue;
    const z = Math.sqrt(Math.max(0, 1 - x * x - y * y)), lit = x * sin(ph) - z * cos(ph); // sun is towards +x in this frame
    let v = 1; for (const s of seas) { const q = m.tilt, sx = x * cos(q) - y * sin(q), sy = x * sin(q) + y * cos(q); v -= .2 * smooth(s[2] * 1.35, s[2] * .6, Math.hypot(sx - s[0], sy - s[1])); }
    for (const s of cr) v += .05 * smooth(s[2], 0, Math.hypot(x - s[0], y - s[1]));
    v = Math.max(.6, v) * (.86 + .14 * z); const l = smooth(-.03, .16, lit), k = (j * n + i) * 4;
    p[k] = 255 * v; p[k + 1] = 250 * v; p[k + 2] = 236 * v + 6; p[k + 3] = 255 * a * lerp(.055, 1, l);
  }
  c.putImageData(im, 0, 0); return o;
}

function drawSky(c, x0, x1, y0) {
  const s = skyc, gr = c.createLinearGradient(0, Math.min(0, y0 * .5), 0, 700); gr.addColorStop(0, rgb(s[0])); gr.addColorStop(.55, rgb(s[1])); gr.addColorStop(1, rgb(s[2])); c.fillStyle = gr; c.fillRect(x0, y0, x1 - x0, 1300 - y0);
  const sp = project(C.sunp.az, C.sun);
  if (sp && C.sun > -14 && C.sun < 14) { const a = (1 - Math.abs(C.sun + 1) / 14) * .75 * (1 - C.flurry * .6), q = c.createRadialGradient(sp[0], Math.min(sp[1], 640), 0, sp[0], Math.min(sp[1], 640), 760); q.addColorStop(0, rgb([255, 176, 112], a)); q.addColorStop(.4, rgb([240, 140, 120], a * .4)); q.addColorStop(1, rgb([200, 120, 140], 0)); c.fillStyle = q; c.fillRect(x0, y0, x1 - x0, 1300 - y0); }
  bright = [];
  const night = smooth(-3, -13, C.sun) * (1 - C.flurry * .75);
  if (night > .01) {
    const mw = night * (1 - .93 * Math.sqrt(moonlit)); c.globalCompositeOperation = 'lighter';
    if (mw > .1) for (const [ra, dec, r, a] of MILKY) { const h = horiz(ra, dec, C.ms); if (h.alt < 2) continue; const p = project(h.az, h.alt); if (!p || p[0] < x0 - 30 || p[0] > x1 + 30) continue; const q = r * 1.7; c.globalAlpha = .05 * a * mw * smooth(2, 25, h.alt); c.drawImage(PUFF, p[0] - q, p[1] - q, 2 * q, 2 * q); }
    c.globalAlpha = 1;
    for (const [ra, dec, mg, bv] of STAR) {
      const h = horiz(ra, dec, C.ms); if (h.alt < 1) continue; const p = project(h.az, h.alt); if (!p || p[0] < x0 || p[0] > x1 || p[1] < y0) continue;
      const lim = 5.4 - 1.5 * moonlit, a = clamp((lim - mg) / 3.2 + .12) * night * smooth(0, 14, h.alt); if (a <= .02) continue;
      const r = mg < 1.6 ? 1.75 - mg * .22 : Math.max(.55, 1.45 - mg * .17);
      if (mg < 2.1) bright.push([p[0], p[1], r, a, starCol(bv), ra]); else { c.fillStyle = `rgba(${starCol(bv)},${a})`; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fill(); }
    }
    for (const n in PLANETS) { const q = planetAt(n, C.ms); if (q.alt < 1) continue; const p = project(q.az, q.alt); if (p) bright.push([p[0], p[1], PLANETS[n][0] * .85, night * smooth(0, 10, q.alt), PLANETS[n][1], -1]); }
    c.globalCompositeOperation = 'source-over';
  }
  if (sp && C.sun > -1.5) { c.fillStyle = rgb(mix([255, 190, 120], [255, 252, 235], smooth(0, 15, C.sun)), 1 - C.flurry * .6); c.beginPath(); c.arc(sp[0], sp[1], 21, 0, 7); c.fill(); }
  const m = C.moon, mp = project(m.az, m.alt);
  if (mp && m.alt > -2 && C.illum > .015) {
    const R = 23, day = smooth(-4, 6, C.sun), b = project(m.az, m.alt + .5), up = atan2(b[1] - mp[1], b[0] - mp[0]);
    // which way the lit edge points: along the great circle towards the sun
    const da = (C.sunp.az - m.az) * RAD, bear = atan2(sin(da) * cos(C.sun * RAD), cos(m.alt * RAD) * sin(C.sun * RAD) - sin(m.alt * RAD) * cos(C.sun * RAD) * cos(da)), ang = up + bear;
    const dpx = S * shot.z * dpr, sprR = Math.min(140, R * dpx), HA = (lst(C.ms) - m.ra) * RAD, par = atan2(sin(HA), Math.tan(LAT) * cos(m.dec * RAD) - sin(m.dec * RAD) * cos(HA));
    const spr = moonSprite(sprR, { elong: m.elong, tilt: (ang + Math.PI / 2 * 0) - (up + Math.PI / 2) + par });
    const ha = (1 - day) * C.illum * (.55 + .4 * C.flurry), h1 = c.createRadialGradient(...mp, R * .8, ...mp, 330); h1.addColorStop(0, rgb([200, 215, 255], .5 * ha)); h1.addColorStop(.12, rgb([160, 185, 245], .22 * ha)); h1.addColorStop(.4, rgb([130, 155, 230], .08 * ha)); h1.addColorStop(1, rgb([120, 150, 220], 0));
    c.globalCompositeOperation = 'lighter'; c.fillStyle = h1; c.fillRect(mp[0] - 340, mp[1] - 340, 680, 680); c.globalCompositeOperation = 'source-over';
    c.save(); c.translate(...mp); c.rotate(ang); c.globalAlpha = lerp(1, .55, day) * (1 - .5 * C.flurry); const q = spr.width / dpx / 2; c.drawImage(spr, -q, -q, 2 * q, 2 * q); c.restore();
  }
}
const PUFF = (() => { const o = document.createElement('canvas'); o.width = o.height = 64; const c = o.getContext('2d'), q = c.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(205,215,255,1)'); q.addColorStop(.5, 'rgba(190,200,250,.35)'); q.addColorStop(1, 'rgba(180,195,250,0)'); c.fillStyle = q; c.fillRect(0, 0, 64, 64); return o; })();
const GRAIN = (() => { const o = document.createElement('canvas'); o.width = o.height = 220; const c = o.getContext('2d'), im = c.createImageData(220, 220), r = rng(3); for (let i = 0; i < im.data.length; i += 4) { const v = r() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } c.putImageData(im, 0, 0); return o; })();

function drawStill() {
  Object.assign(shot, { x: cam.x, y: cam.y, z: cam.z }); setLight();
  const c = sg; c.setTransform(1, 0, 0, 1, 0, 0); useCam(c, shot);
  const x0 = shot.x - vw / 2 / S / shot.z - 10, x1 = shot.x + vw / 2 / S / shot.z + 10, y0 = shot.y - vh / 2 / S / shot.z - 10;
  drawSky(c, x0, x1, y0);
  hz = .62; band(c, G.far, L(mix(ground(0), [120, 130, 160], .35)), x0, x1);
  hz = .42; band(c, x => G.far(x + 420) + 44, L(mix(ground(0), [90, 110, 130], .4)), x0, x1);
  { const r = rng(21); for (let i = 0; i < 150; i++) { const x = -700 + r() * 3300, y = G.far(x + 420) + 48 + r() * 10; if (gs(x, 640, 200) + gs(x, 1080, 90) + gs(x, 1900, 200) + gs(x, -300, 200) > r()) { hz = .4; pine(c, x, y, 22 + r() * 16, i); } } }
  const land = (f, k, h) => { hz = h; const t = [580, 700, 818, 892][k], q = c.createLinearGradient(0, t, 0, t + [190, 130, 110, 80][k]), gr = ground(k); q.addColorStop(0, L(mix(gr, [255, 255, 255], .25))); q.addColorStop(1, L(mix(gr, [104, 128, 190], .2))); band(c, f, q, x0, x1); };
  land(G.hill, 0, .24);
  { // field walls and the wood on the hill
    hz = .24; c.strokeStyle = L('#8d8f9c', .55); c.lineWidth = 2; for (const [a, b] of [[430, 560], [20, -60], [1120, 1010], [1640, 1760]]) { c.beginPath(); c.moveTo(a, G.hill(a)); c.quadraticCurveTo((a + b) / 2, G.hill(a) + 30, b, 780); c.stroke(); }
    const r = rng(33); for (let i = 0; i < 74; i++) { const x = r() < .5 ? 1060 - r() * 560 : 1580 + r() * 900; const y = G.hill(x) + 6 + r() * 34; if (x > 700 && x < 990) continue; pine(c, x, y, 34 + r() * 26, i + 50); }
    for (let i = 0; i < 20; i++) { const x = -60 - i * 38 + r() * 20; pine(c, x, G.hill(x) + 8 + r() * 20, 36 + r() * 24, i + 200); }
  }
  hz = .2; houses.forEach((h, i) => h.tier === 'hill' && drawHouse(c, h, i)); domeShed(c);
  land(G.a, 1, .1); hz = .09;
  { const r = rng(12); for (const [x, h] of [[486, 72], [520, 88], [706, 60], [1012, 78], [1046, 98], [1330, 74], [1362, 92], [70, 80], [30, 98], [-20, 74], [250, 70], [1790, 92], [1832, 70], [1880, 104], [1950, 84], [2010, 100]]) pine(c, x, G.a(x) + 6 + r() * 6, h, x + 900); for (let i = 0; i < 26; i++) { const x = i % 2 ? -90 - i * 26 : 2060 + i * 26; pine(c, x, G.a(x) + 10, 70 + r() * 40, i + 400); } }
  church(c); houses.forEach((h, i) => h.tier === 'a' && drawHouse(c, h, i));
  { const r = rng(9); c.fillStyle = L('#9a9698'); for (let i = 0; i < 9; i++) { const x = 800 + i * 21 + r() * 8, y = 728 + r() * 10; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - 9); c.quadraticCurveTo(x + 4, y - 14, x + 8, y - 9); c.lineTo(x + 8, y); c.fill(); } }
  land(G.b, 2, .04); hz = .03;
  c.fillStyle = C.snow > .5 ? L('#d5dceb') : L('#b9ae98'); c.beginPath(); c.moveTo(770, 748); c.bezierCurveTo(740, 800, 800, 850, 778, 960); c.lineTo(842, 960); c.bezierCurveTo(850, 860, 780, 800, 784, 748); c.closePath(); c.fill(); // the lane
  for (const [x, h] of [[508, 78], [1398, 98], [1424, 74], [1640, 84], [240, 90]]) pine(c, x, G.b(x) + 6, h, x + 70);
  houses.forEach((h, i) => h.tier === 'b' && drawHouse(c, h, i));
  hz = 0; land(G.c, 3, 0);
  bare(c, 1000, G.c(1000) + 6, 104, 5); bare(c, 1872, G.c(1872) + 6, 150, 11); pine(c, 40, G.c(40) + 6, 130, 71); pine(c, -30, G.c(-30) + 14, 160, 72); pine(c, 1985, G.c(1985) + 8, 170, 73); pine(c, 2060, G.c(2060) + 18, 190, 74); 
  for (let i = 0; i < 16; i++) { pine(c, -110 - i * 60, 914 + (i % 3) * 14, 150 + (i * 37 % 60), 500 + i); pine(c, 2140 + i * 60, 914 + (i % 3) * 14, 150 + (i * 53 % 60), 540 + i); }
  // road
  c.fillStyle = C.snow > .5 ? L('#c3cbdc') : L('#9b958f'); c.beginPath(); c.moveTo(x0, 936); c.lineTo(x1, 936); c.lineTo(x1, 966); c.lineTo(x0, 966); c.closePath(); c.fill();
  c.fillStyle = L(C.snow > .5 ? '#a9b2c8' : '#857f7a'); c.fillRect(x0, 943, x1 - x0, 3); c.fillRect(x0, 956, x1 - x0, 3.6);
  houses.forEach((h, i) => h.tier === 'c' && drawHouse(c, h, i)); garden(c); shelter(c);
  c.fillStyle = L(ground(3)); band(c, x => 966 + 2 * sin(x / 23), L(ground(3)), x0, x1);
  // river
  { const q = c.createLinearGradient(0, 985, 0, 1090), ice = mix([96, 118, 150], [178, 198, 226], C.snow); q.addColorStop(0, L(mix(ice, skyc[1], .25))); q.addColorStop(1, L(mix(ice, [60, 80, 130], .35))); band(c, G.bank, q, x0, x1);
    c.fillStyle = L(mix(ground(3), [70, 90, 140], .5), .7); c.beginPath(); for (let x = x0; x <= x1; x += 8) c.lineTo(x, G.bank(x)); for (let x = x1; x >= x0; x -= 8) c.lineTo(x, G.bank(x) + 5); c.fill();
    const r = rng(61); for (let i = 0; i < 46; i++) { const x = -700 + r() * 3300, y = 1000 + r() * 90; if (C.snow > .3) { c.fillStyle = L(SNOW, .1 + r() * .22); c.beginPath(); c.ellipse(x, y, 40 + r() * 130, 2 + r() * 5, 0, 0, 7); c.fill(); } }
    if (C.snow > .8) { c.strokeStyle = L('#f6faff', .5); c.lineWidth = 1.6; const half = !(iceNight(C) && C.t < H(21, 20)); c.beginPath(); c.ellipse(360, 1026, 44, 10, 0, 0, 7); if (half) { c.moveTo(492, 1026); c.ellipse(448, 1026, 44, 10, 0, 0, 7); } if (C.illum > .9) c.stroke(); } }
  bridge(c);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'overlay'; c.globalAlpha = .045; c.fillStyle = c.createPattern(GRAIN, 'repeat'); c.fillRect(0, 0, still.width, still.height); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}

/* ---------- what moves ---------- */
const WARM = [255, 196, 108], RED = [255, 58, 44];
const glowS = [WARM, RED].map(col => { const o = document.createElement('canvas'); o.width = o.height = 128; const c = o.getContext('2d'), q = c.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, rgb(col, .8)); q.addColorStop(.25, rgb(col, .28)); q.addColorStop(.6, rgb(col, .07)); q.addColorStop(1, rgb(col, 0)); c.fillStyle = q; c.fillRect(0, 0, 128, 128); return o; });
const isIn = u => u && HOUSES[u] ? HOUSES[u].at(C) || '' : '';
function lampOn(w) { // is there light in this particular pane
  if (!w.u) return 0; const dark = C.sun < 1.5; if (!dark) return 0;
  if (w.u === 'barn') return isIn('gil') === 'lambing' ? 1 : 0;
  if (w.u === 'lamp') return isIn('lamp') ? 1 : ['uHome', 'uReturn'].includes(isIn('una')) ? .8 : 0;
  const id = isIn(w.u); if (!id) return 0;
  if (id === 'kit' || id === 'kitAfter') return .5; if (id === 'prueRed' || id === 'uList') return .8; if (w.u === 'bakery' && id === 'noor') return w.shop ? 1 : 0; if (w.u === 'bakery') return w.shop ? 0 : 1;
  if (w.u === 'teale') return id === 'teale' ? (w.y > 50 ? .7 : 0) : 1;
  return 1;
}
const isRed = w => w.u === 'lamp' ? !!isIn('lamp') || isIn('una') === 'uReturn' : w.dome;
function litPane(c, w, a, tm) {
  const red = isRed(w), col = red ? RED : WARM, fl = calm ? 1 : 1 + .035 * sin(tm / 900 + w.wx) + .02 * sin(tm / 230 + w.wx * 3), A = a * fl;
  c.save();
  if (w.house) { local(c, w.house, w.f);
    const { x, y, w: ww, h } = w, q = c.createRadialGradient(x + ww * .5, y + h * .62, 1, x + ww / 2, y + h / 2, Math.max(ww, h) * .8);
    q.addColorStop(0, red ? 'rgb(255,96,70)' : 'rgb(255,232,170)'); q.addColorStop(.5, red ? 'rgb(214,36,30)' : 'rgb(255,190,98)'); q.addColorStop(1, red ? 'rgb(120,10,18)' : 'rgb(214,120,52)');
    c.globalAlpha = clamp(A); c.fillStyle = q; c.fillRect(x, y, ww, h);
    if (!red) { c.fillStyle = 'rgba(120,48,24,.55)'; if (!w.barn && !w.shop) { poly(c, [[x, y + h], [x + ww * .26, y + h], [x + ww * .12, y + h * .4], [x + ww * .15, y], [x, y]]); c.fill(); poly(c, [[x + ww, y + h], [x + ww * .74, y + h], [x + ww * .88, y + h * .4], [x + ww * .85, y], [x + ww, y]]); c.fill(); }
      c.fillStyle = 'rgba(80,34,22,.7)';
      if (w.piano) { c.fillRect(x + ww * .25, y, ww * .55, h * .34); c.fillRect(x + ww * .2, y + h * .34, ww * .65, 2); }
      if (w.plant || w.sill) { const k = w.sill ? 1.7 : 1; c.fillRect(x + ww * .62, y, 5 * k, 4 * k); for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x + ww * .62 + 2.5 * k + (i - 2) * 2.4 * k, y + (6 + (i % 2) * 3) * k, 2.4 * k, 0, 7); c.fill(); } }
      if (w.shop) { c.fillRect(x + 2, y + h * .3, ww - 4, 1.5); for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(x + 6 + i * (ww - 12) / 4, y + h * .3 + 3.4, 3.6, 2.4, 0, 0, 7); c.fill(); } } }
    c.fillStyle = red ? 'rgb(60,14,20)' : 'rgb(116,70,44)'; if (!w.barn) bars(c, w, x, y, ww, h);
  } else { arch(c, w, 0); c.globalAlpha = clamp(A); const q = c.createLinearGradient(0, w.wy - w.wh / 2, 0, w.wy + w.wh / 2); if (red) { q.addColorStop(0, 'rgb(150,16,20)'); q.addColorStop(1, 'rgb(255,70,50)'); } else { q.addColorStop(0, 'rgb(226,120,70)'); q.addColorStop(.5, 'rgb(255,205,120)'); q.addColorStop(1, 'rgb(150,120,170)'); } c.fillStyle = q; c.fill();
    if (w.u === 'church') { c.strokeStyle = 'rgba(60,30,40,.7)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(w.wx, w.wy - w.wh / 2); c.lineTo(w.wx, w.wy + w.wh / 2); c.moveTo(w.wx - w.ww / 2, w.wy); c.lineTo(w.wx + w.ww / 2, w.wy); c.stroke(); } }
  c.restore();
  const dim = smooth(1.5, -7, C.sun), R = Math.max(w.ww, w.wh) * 2.5; c.globalCompositeOperation = 'lighter'; c.globalAlpha = clamp(A * .62 * dim); c.drawImage(glowS[red ? 1 : 0], w.wx - R, w.wy - R, 2 * R, 2 * R);
  // spilled on the ground, and a long way down in the river
  const gy = w.house ? w.house.y : w.dome ? DOME.y : 714; if (w.f !== 's' || 1) { c.globalAlpha = clamp(A * .34 * dim * (w.wy > gy - 60 * (w.house ? w.house.s : 1) ? 1 : .4)); c.drawImage(glowS[red ? 1 : 0], w.wx - w.ww * 1.7, gy - w.ww * .16, w.ww * 3.4, w.ww * 1.25); }
  if (w.wy > 700 || red) { c.globalAlpha = clamp(A * .2 * dim); c.drawImage(glowS[red ? 1 : 0], w.wx - w.ww * .55 + (calm ? 0 : sin(tm / 1400 + w.wx) * 1.5), 988, w.ww * 1.1, 104); }
  c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
}
const figure = (c, x, y, s, step, col = '#2c2a3a', o = {}) => {
  c.save(); c.translate(x, y); c.scale(s * (o.left ? -1 : 1), s); c.lineCap = 'round'; const k = sin(step) * 4;
  c.strokeStyle = L('#24222e'); c.lineWidth = 2.6; c.beginPath(); c.moveTo(1, -10); c.lineTo(k, 0); c.moveTo(-1, -10); c.lineTo(-k, 0); c.stroke();
  c.strokeStyle = c.fillStyle = L(col); if (o.arms) { c.lineWidth = 2.6; c.beginPath(); c.moveTo(-9, -14); c.lineTo(0, -19); c.lineTo(9, -15.5); c.stroke(); }
  c.beginPath(); c.moveTo(-5.6, -7); c.quadraticCurveTo(0, -5.6, 5.6, -7); c.quadraticCurveTo(4.6, -18, 2.4, -21.5); c.lineTo(-2.4, -21.5); c.quadraticCurveTo(-4.6, -18, -5.6, -7); c.fill();
  c.fillStyle = L('#ecc6a8'); c.beginPath(); c.arc(.4, -24.6, 3.2, 0, 7); c.fill();
  c.fillStyle = L(o.scarf || o.hat || '#5a4638'); c.beginPath(); c.arc(-.3, -25.4, 3.9, Math.PI * .92, Math.PI * 2.02); if (o.scarf) c.quadraticCurveTo(-1, -22, -4, -20.5); c.closePath(); c.fill(); if (o.hat) { c.beginPath(); c.arc(-.3, -29.6, 1.3, 0, 7); c.fill(); }
  if (o.carry) { c.fillStyle = L('#6a6a72'); c.fillRect(5, -12, 6, 7); }
  c.restore();
};
const GATE = DOORX - 26;
const errands = c => { // people on their way to and from a house with nobody in it: [from sec, to sec, x0, x1, style]
  const T0 = (h, m, s = 0) => (h * 60 + m) * 60 + s, o = [], trip = (a, b, side, st) => { o.push([a - 55, a - 8, side < 0 ? 1180 : 2060, GATE, st], [a - 8, a, 0, 0, st], [b, b + 8, 1, 1, st], [b + 8, b + 55, GATE, side < 0 ? 1180 : 2060, st]); };
  if (away(c)) return o;
  if (c.dow === 3) { trip(T0(19, 51), T0(19, 58), -1, { hat: '#8a3f46' }); trip(T0(20, 0), T0(20, 10), 1, { carry: 1, hat: '#4a4a3c' }); }
  if (c.dow === 1) trip(T0(20, 20), T0(20, 55), -1, { scarf: '#c9b04e' });
  if (c.dow === 2) trip(T0(21, 0), T0(21, 42), -1, { carry: 1, hat: '#333' });
  if (c.dow === 5) trip(T0(6, 0), T0(6, 14), -1, { carry: 1 });
  if (c.md === '01-06' && c.y === 2027) o.push([T0(22, 40, 50), T0(22, 41, 12), STOPX + 30, GATE, { carry: 1, scarf: '#b5485a' }], [T0(22, 41, 12), T0(22, 41, 25), 0, 0, { carry: 1, scarf: '#b5485a' }]);
  return o;
};
function people(c) {
  const s = (C.ms - new Date(C.y, C.d.getMonth(), C.d.getDate()).getTime()) / 1000;
  for (const [a, b, x0, x1, st] of errands(C)) if (s >= a && s < b) { const u = (s - a) / (b - a); if (x0 < 2) { const v = x0 ? 1 - u : u; figure(c, lerp(GATE, DOORX, v), lerp(938, UNA.y + 2, v), lerp(1.3, 1.12, v), s * 7, '#2c2a3a', st); } else figure(c, lerp(x0, x1, u), 940, 1.3, s * 7, '#2c2a3a', { ...st, left: x1 < x0 }); }
}
function bus(c) { // 22.38.50 round the corner, 22.40 at the stop, one minute, then the bridge
  const s = (C.ms - new Date(C.y, C.d.getMonth(), C.d.getDate()).getTime()) / 1000, a = H(22, 40) * 60; let x, on = 1;
  if (s > a - 70 && s < a) x = lerp(2900, STOPX, 1 - (1 - (s - a + 70) / 70) ** 2); else if (s >= a && s < a + 60) x = STOPX; else if (s >= a + 60 && s < a + 125) { const u = (s - a - 60) / 65; x = lerp(STOPX, 330, u * u * (3 - 2 * u)); } else if (s >= a + 125 || s < H(6, 20) * 60) { x = 330; on = s < a + 500 && s > a ? 1 : 0; } else return;
  const y = 962; c.save(); c.translate(x, y); c.fillStyle = 'rgba(10,14,36,.35)'; c.beginPath(); c.ellipse(0, 2, 72, 5, 0, 0, 7); c.fill();
  c.fillStyle = L('#9c4a42'); c.beginPath(); c.roundRect(-66, -50, 132, 46, 7); c.fill(); c.fillStyle = L('#ece2cc'); c.fillRect(-66, -24, 132, 5); if (C.snow > .3) { c.fillStyle = L(SNOW); c.beginPath(); c.roundRect(-62, -53, 124, 6, 3); c.fill(); }
  for (let i = 0; i < 5; i++) { c.fillStyle = on ? 'rgb(255,214,140)' : L('#3a4666'); c.fillRect(-60 + i * 24 + (i ? 4 : 0), -44, i ? 20 : 22, 17); } c.fillStyle = L('#22222c'); for (const w of [-40, 40]) { c.beginPath(); c.arc(w, -3, 8, 0, 7); c.fill(); }
  if (on) { c.fillStyle = L('#22222c'); c.beginPath(); c.arc(-50, -33, 4, 0, 7); c.fill(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .8; c.drawImage(glowS[0], -170, -56, 210, 90); c.globalAlpha = .5; c.drawImage(glowS[0], -90, -70, 180, 90); c.drawImage(glowS[1], 52, -26, 26, 26); }
  c.restore();
}
function catAt() { const t = C.t, y = x => G.c(x) + 6;
  if (span(t, H(3), H(3, 25))) return [1300 + ((C.ms / 1000) % 1500) * .14, 946, 1]; if (span(t, H(3, 25), H(7))) return [424, G.b(424) + 14]; if (span(t, H(22, 28), H(22, 41))) return [STOPX + 6, 919]; if (span(t, H(22, 41), H(23, 20))) return [60, 940];
  if (span(t, H(17), H(18, 30))) return [1150, y(1150) + 16]; if (span(t, H(18, 30), H(20))) return [690, G.b(690) + 14]; if (span(t, H(20), H(22, 28))) return [GATE + 60, 923]; if (span(t, H(9), H(17))) return [1745, UNA.y + 8]; return [GATE - 46, 921]; }
function cat(c, tm) { const [x, y, walk] = catAt(); c.save(); c.translate(x, y); c.scale(1.15, 1.15); const col = L('#6d717f'), dk = L('#4d505e'); c.fillStyle = col;
  if (walk) { c.beginPath(); c.ellipse(0, -8, 9, 4, 0, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = 1.8; const k = sin(tm / 160) * 2.5; for (const q of [-6, 6]) { c.beginPath(); c.moveTo(q, -7); c.lineTo(q + k, 0); c.moveTo(q, -7); c.lineTo(q - k, 0); c.stroke(); } c.beginPath(); c.moveTo(-8, -9); c.quadraticCurveTo(-15, -14, -13, -20); c.stroke(); c.translate(9, 0); }
  else { c.beginPath(); c.ellipse(0, -6, 5.4, 6.6, 0, 0, 7); c.fill(); c.strokeStyle = dk; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.moveTo(-4, -1); c.quadraticCurveTo(-11, 0 + sin(tm / 1300), -10, -5); c.stroke(); }
  c.fillStyle = col; c.beginPath(); c.arc(1, -14, 4, 0, 7); c.fill(); poly(c, [[-2.6, -16], [-2, -21], [.6, -17.4]]); c.fill(); c.fillStyle = L('#ffffff'); poly(c, [[1.6, -17.4], [4.2, -21], [4.6, -15.6]]); c.fill(); c.restore(); }
function skaters(c, tm) { if (!iceNight(C)) return; const s = calm ? 40 : tm / 1000, list = [['#7a3f46', 700, 210, .23, 0], ['#3f5a7a', 900, 260, .31, 2], ['#4a6a52', 780, 150, -.27, 4], ['#2c2a3a', 1050, 190, .19, 1], ['#8a6a3a', 620, 120, -.35, 3]];
  if (C.t < H(20, 51) && C.t >= H(19, 51)) list.push(['#5a4a7a', 360, 44, .5, 0, 1]); if (C.t >= H(21, 5)) list.push(['#7a5a3f', 448, 44, -.5, 0, 1]);
  for (const [col, x, r, v, p, small] of list.sort((a, b) => sin(s * a[3] + a[4]) - sin(s * b[3] + b[4]))) { const a = s * v + p, X = x + cos(a) * r, Y = 1032 + sin(a) * (small ? 9 : 22), left = -sin(a) * v < 0; c.globalAlpha = .25; c.fillStyle = '#0b1230'; c.beginPath(); c.ellipse(X, Y + 1, 9, 2, 0, 0, 7); c.fill(); c.globalAlpha = 1; figure(c, X, Y, 1.35 + sin(a) * .12, .8 + sin(s * 1.6 + p) * .5, col, { arms: 1, left, hat: ['#d9a441', '#c9564e', '#e6dfd0', '#5f8f86'][Math.round(x) % 4] }); } }

const smoke = [], flakes = Array.from({ length: 620 }, (_, i) => { const r = rng(i + 1); return [r(), r(), .3 + r() * .7, r() * 7]; });
let meteor = null;
function clockFace(c, x, y, r, ms, big) {
  const d = new Date(ms + FAST * 6e4), m = d.getMinutes() + d.getSeconds() / 60, h = d.getHours() % 12 + m / 60, lit = C.sun < 1.5 ? 1 : 0;
  c.fillStyle = L('#4a4348'); c.beginPath(); c.arc(x, y, r + 2.6, 0, 7); c.fill(); c.fillStyle = lit ? 'rgb(250,232,188)' : L('#f7f2e4'); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  c.strokeStyle = '#33272a'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.lineWidth = i % 3 ? 1.1 : 2.2; c.beginPath(); c.moveTo(x + sin(a) * r * .8, y - cos(a) * r * .8); c.lineTo(x + sin(a) * r * .93, y - cos(a) * r * .93); c.stroke(); }
  c.lineCap = 'round'; c.lineWidth = 2.6; let a = h * Math.PI / 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sin(a) * r * .5, y - cos(a) * r * .5); c.stroke(); c.lineWidth = 1.7; a = m * Math.PI / 30; c.beginPath(); c.moveTo(x, y); c.lineTo(x + sin(a) * r * .8, y - cos(a) * r * .8); c.stroke();
  if (lit) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .4; c.drawImage(glowS[0], x - r * 3, y - r * 3, r * 6, r * 6); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
}

const hidden = (x, y) => y > Math.min(G.far(x), G.far(x + 420) + 44, G.hill(x)) - 3 || x > 730 && x < 816 && y > 392 || x > 800 && x < 1002 && y > 555 || houses.some(h => h.tier === 'hill' && x > h.x - 6 && x < h.x + (h.gw + h.L) * h.s + 6 && y > h.y - (h.h + h.rh + 34) * h.s - 6) || Math.abs(x - DOME.x) < 32 && y > DOME.y - 68;
let last = 0, stillAt = 0, need = true;
function frameLoop(tm) {
  requestAnimationFrame(frameLoop); if (tm - last < 30) return; const dt = Math.min(80, tm - last); last = tm;
  C = context(nowMs());
  const k = calm ? 1 : 1 - Math.exp(-dt / 260); let moving = false;
  for (const q of ['x', 'y', 'z']) { const e = goal[q] - cam[q]; if (Math.abs(e) > (q === 'z' ? .001 : .15)) { cam[q] += e * k; moving = true; } else cam[q] = goal[q]; }
  const key = Math.floor(C.ms / 3e4) + '|' + isIn('dome'); // twice a minute, or when the view has come to rest
  const settled = !moving && (shot.x !== cam.x || shot.z !== cam.z || shot.y !== cam.y);
  if (need || settled || (key !== shot.key && !moving)) { drawStill(); shot.key = key; need = false; }
  const c = g; c.setTransform(1, 0, 0, 1, 0, 0);
  if (shot.x === cam.x && shot.z === cam.z && shot.y === cam.y) c.drawImage(still, 0, 0);
  else { const r = cam.z / shot.z, ox = (vw / 2 - vw / 2 * r + (shot.x - cam.x) * S * cam.z) * dpr, oy = (vh / 2 - vh / 2 * r + (shot.y - cam.y) * S * cam.z) * dpr; c.fillStyle = rgb(skyc[0]); c.fillRect(0, 0, cv.width, cv.height); c.drawImage(still, ox, oy, still.width * r, still.height * r); }
  useCam(c, cam); hz = 0;
  for (const [x, y, r, a, col, ph] of bright) { if (hidden(x, y)) continue; const tw = calm || ph < 0 ? 1 : .8 + .2 * sin(tm / 260 + ph * 9) * sin(tm / 410 + ph * 3); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * tw * .5; const R = r * 5; c.drawImage(PUFF, x - R, y - R, 2 * R, 2 * R); c.globalAlpha = a * tw; c.fillStyle = `rgb(${col})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const shower = ['08-11', '08-12', '08-13', '12-13', '12-14', '01-03'].includes(C.night.slice(5)); if (!calm && !meteor && C.sun < -10 && C.flurry < .4 && Math.random() < dt / (shower ? 9000 : 240000)) meteor = { x: 200 + Math.random() * 1500, y: 40 + Math.random() * 200, a: .5 + Math.random() * 1.6, t: 0 };
  if (meteor) { meteor.t += dt / 700; const m = meteor, l = 190, x = m.x + cos(m.a) * l * m.t * 1.4, y = m.y + sin(m.a) * l * m.t; const q = c.createLinearGradient(x - cos(m.a) * 90, y - sin(m.a) * 60, x, y), f = sin(Math.min(1, m.t) * Math.PI); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(1, `rgba(255,252,240,${.9 * f})`); c.strokeStyle = q; c.lineWidth = 1.6; if (y < 540) { c.beginPath(); c.moveTo(x - cos(m.a) * 90, y - sin(m.a) * 60); c.lineTo(x, y); c.stroke(); } if (m.t > 1) meteor = null; }
  clockFace(c, CLK.x, CLK.y, CLK.r, C.ms);
  // moon on the river
  { const m = C.moon, p = project(m.az, m.alt); if (p && moonlit > .08) { c.globalCompositeOperation = 'lighter'; const r = rng(5); for (let i = 0; i < 26; i++) { const y = 992 + r() * 92, w = (12 + r() * 46) * (.5 + (y - 985) / 100), a = .12 * moonlit * (calm ? 1 : .6 + .4 * sin(tm / (700 + i * 40) + i)); c.fillStyle = `rgba(214,226,255,${a})`; c.beginPath(); c.ellipse(p[0] + (r() - .5) * 46, y, w, 1.4 + r(), 0, 0, 7); c.fill(); } c.globalCompositeOperation = 'source-over'; } }
  for (const w of windows) { const to = lampOn(w); w.glow += (to - w.glow) * (calm || w.fresh === undefined ? 1 : 1 - Math.exp(-dt / 420)); w.fresh = 1; if (w.glow > .01) litPane(c, w, w.glow, tm); }
  // smoke from anyone who's in
  if (!calm) { for (const h of houses) if (h.smoke && h.win.some(w => w.u && w.glow > .3 && w.u !== 'lamp') && Math.random() < dt / 420) smoke.push({ x: h.smoke[0], y: h.smoke[1], t: 0, s: h.s, v: Math.random() });
    for (let i = smoke.length; i--;) { const p = smoke[i]; p.t += dt / 7000; if (p.t > 1) { smoke.splice(i, 1); continue; } const R = (5 + p.t * 26) * p.s; c.globalAlpha = .2 * sin(Math.PI * Math.sqrt(p.t)) * lerp(.5, 1, clamp(amb[1] / 160)); c.drawImage(PUFF, p.x + (p.t * 38 + sin(p.t * 7 + p.v * 6) * 5) * p.s - R, p.y - p.t * 92 * p.s - R, 2 * R, 2 * R); } c.globalAlpha = 1; }
  people(c); cat(c, tm); bus(c); skaters(c, tm);
  if (C.flurry) { c.setTransform(dpr, 0, 0, dpr, 0, 0); const n = Math.floor(620 * C.flurry); for (let i = 0; i < n; i++) { const [a, b, z, p] = flakes[i], t = calm ? 0 : tm / 1000; const y = mod(b * vh + t * 26 * z * (1 + C.flurry), vh + 10) - 5, x = mod(a * vw + sin(t * .5 + p) * 16 * z + t * 7 * z, vw + 10) - 5; c.fillStyle = L([255, 255, 255].map(v => v * 1.6), .35 + z * .5); c.beginPath(); c.arc(x, y, z * 1.9, 0, 7); c.fill(); } }
  if (window.afterFrame) afterFrame();
}
