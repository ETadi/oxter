/* ------------------------------------------------------------------
   KNOCKING
------------------------------------------------------------------- */
const $ = id => document.getElementById(id);
const spots = [], room = $('room'), said = $('said'), foot = $('foot');
const main = {}; for (const w of windows) if (w.u && HOUSES[w.u] && (!main[w.u] || w.ww * w.wh > main[w.u].ww * main[w.u].wh)) main[w.u] = w;
const small = {};
function spot(u, x, y, w, h, first) {
  const b = document.createElement('button'); b.className = 'spot'; b.type = 'button'; b.dataset.name = HOUSES[u].name; b.setAttribute('aria-label', HOUSES[u].name); if (!first) { b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); }
  b.addEventListener('click', () => { if (!dragged) knock(u, b); }); $('spots').append(b); const s = { b, u, x, y, w, h }; spots.push(s); return s;
}
for (const w of windows) if (w.u && HOUSES[w.u] && w.u !== 'tower') spot(w.u, w.wx, w.wy, w.ww + 8, w.wh + 8, main[w.u] === w);
spot('tower', CLK.x, CLK.y, 56, 56, true); const iceSpot = spot('ice', 780, 1034, 700, 60, true), catSpot = spot('cat', 0, 0, 34, 34, true);

let open = null, home = { x: 960, y: 540 }, dragged = false, opener = null;
function layout() {
  vw = innerWidth; vh = innerHeight; dpr = Math.min(2, devicePixelRatio || 1);
  S = Math.max(Math.min(vh / HH, vw / 1840), vh / HH * .74); for (const c of [cv, still]) { c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr); }
  const lim = Math.max(0, 940 - vw / 2 / S); home.x = clamp(home.x, 960 - lim, 960 + lim); home.y = HH - vh / 2 / S; aim(); Object.assign(cam, goal); need = true;
}
function aim() {
  if (!open || open.flat) return Object.assign(goal, { x: home.x, y: home.y, z: 1 });
  const z = vw < 760 ? 1.5 : 1.75, narrow = vw < 760, left = open.x > 960, fx = narrow ? .5 : left ? .74 : .26, fy = narrow ? .2 : .56;
  let x = open.x - (fx - .5) * vw / S / z, y = open.y - (fy - .5) * vh / S / z; if (!narrow) y = Math.min(y, HH - vh / 2 / S / z);
  Object.assign(goal, { x, y, z }); room.classList.toggle('left', left && !narrow);
}
const curl = s => s.replace(/(^|[\s(>])"/g, '$1“').replace(/"/g, '”').replace(/(^|[\s(>“])'/g, '$1‘').replace(/'/g, '’');
const paras = s => curl(s.trim()).split(/\n\s*\n/).map(p => `<p>${p.trim().replace(/\n/g, '<br>')}</p>`).join('');
const read = id => id === 'prueLog' ? prueLog(C) : T[id](C);

function knock(u, b) {
  if (u === 'lamp' && !HOUSES.lamp.at(C)) u = 'una';
  const h = HOUSES[u]; opener = b;
  if (u === 'tower') return clock();
  const id = h.at(C);
  if (!id) { shut(); return say((C.t >= H(8) && (C.sun > 3 || C.t < H(16, 30)) ? h.day : h.dark)(C)); }
  const [name, where, body] = read(id), m = u === 'cat' ? { wx: catSpot.x, wy: catSpot.y } : u === 'ice' ? { wx: 780, wy: 1000 } : main[u];
  open = { u, id, x: m.wx, y: m.wy }; show(name, where, paras(body), h.red && h.red(C) && u !== 'una' ? 'red' : '');
}
function show(name, where, html, cls) {
  room.className = cls; $('name').textContent = name; $('where').textContent = where; $('text').innerHTML = html; aim(); room.hidden = false; $('pane').scrollTop = 0; void room.offsetWidth; room.classList.add('in'); document.body.classList.add('reading'); $('name').focus({ preventScroll: true }); $('hint').classList.add('gone'); said.classList.remove('in');
}
function shut() { if (!open) return; open = null; room.classList.remove('in'); document.body.classList.remove('reading'); aim(); setTimeout(() => { if (!open) room.hidden = true; }, 420); if (opener) opener.focus({ preventScroll: true }); }
let sayT; function say(s) { if (!s) return; said.textContent = s; said.classList.add('in'); $('hint').classList.add('gone'); clearTimeout(sayT); sayT = setTimeout(() => said.classList.remove('in'), 3500 + s.length * 55); }

/* the church clock can be wound */
const LIMIT = 14 * 60;
function clock() {
  open = { u: 'tower', x: CLK.x, y: CLK.y }; const id = HOUSES.tower.at(C), up = id && T[id](C);
  show('The church clock', 'as wound by Walter Dunnet, Sundays', `<svg id="dial" viewBox="-110 -110 220 220" role="img" aria-label="The church clock. Drag the hands."><circle r="104" class="rim"/><circle r="97" class="face"/>${Array.from({ length: 60 }, (_, i) => `<line class="${i % 5 ? 'm' : 'h'}" x1="0" x2="0" y1="${i % 5 ? -91 : -84}" y2="-94" transform="rotate(${i * 6})"/>`).join('')}${['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].map((n, i) => `<text x="${sin(i * Math.PI / 6) * 71}" y="${-cos(i * Math.PI / 6) * 71 + 6}">${n}</text>`).join('')}<path id="hh" d="M-4 12 L-3 -44 L0 -52 L3 -44 L4 12Z"/><path id="mh" d="M-3 16 L-2 -74 L0 -84 L2 -74 L3 16Z"/><circle r="5" class="pin"/></svg><div class="wind"><button type="button" data-w="-60">an hour back</button><button type="button" data-w="60">an hour on</button><button type="button" data-w="0">let it go</button></div><p>You may turn the hands. Oxter will come along with you, a night’s worth in either direction and no more. Other days have to be waited for, the same as anywhere.</p>${up ? `<hr><h3>${up[0]}</h3>${paras(up[2])}` : ''}`, 'clock');
  $('text').querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => wind(+b.dataset.w ? wound + +b.dataset.w : 0)));
  const dial = $('dial'); let prev = null, hand = 1; const ang = e => { const r = dial.getBoundingClientRect(); return [atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2)) / RAD, Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) / r.width * 220]; };
  const diff = (a, b) => mod(a - b + 180, 360) - 180;
  dial.addEventListener('pointerdown', e => { const [a, r] = ang(e), f = faceAngles(); hand = r < 60 && Math.abs(diff(a, f[0])) < Math.abs(diff(a, f[1])) + 8 ? 2 : 1 / 6; prev = a; dial.setPointerCapture(e.pointerId); e.preventDefault(); });
  dial.addEventListener('pointermove', e => { if (prev === null) return; const [a] = ang(e); wind(wound + diff(a, prev) * hand); prev = a; });
  for (const n of ['pointerup', 'pointercancel']) dial.addEventListener(n, () => prev = null);
}
const faceAngles = () => { const d = new Date(C.ms + FAST * 6e4), m = d.getMinutes() + d.getSeconds() / 60; return [(d.getHours() % 12 + m / 60) * 30, m * 6]; };
function wind(m) { wound = clamp(m, -LIMIT, LIMIT); if (Math.abs(wound) < .2) wound = 0; C = context(nowMs()); need = true; $('loose').hidden = !wound; }
$('loose').addEventListener('click', () => wind(0));

/* the bell, if you want it: strikes the hour, by its own lights */
let ac = null, struck = null;
function strike(n) { for (let i = 0; i < n; i++) { const t = ac.currentTime + .1 + i * 2.1; for (const [r, a, d] of [[.5, .26, 5], [1, .3, 3.6], [1.19, .16, 2.6], [1.5, .1, 2], [2, .16, 1.6], [2.74, .06, .9], [3, .05, .7], [4.1, .03, .4]]) { const o = ac.createOscillator(), v = ac.createGain(); o.frequency.value = 262 * r; v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(a * .28, t + .008); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + d + .05); } } }
$('bell').addEventListener('click', () => { const on = $('bell').getAttribute('aria-pressed') !== 'true'; $('bell').setAttribute('aria-pressed', on); $('bell').textContent = on ? 'bell: on' : 'bell: off'; if (on) { ac = ac || new (window.AudioContext || webkitAudioContext)(); ac.resume(); strike(1); } });

/* caption */
function caption() {
  const t = C.t, part = t < H(5) ? 'the small hours' : t < H(8) ? 'early' : t < H(12) ? 'morning' : t < H(16, 30) ? 'afternoon' : t < H(21) ? 'evening' : 'night';
  const day = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][C.dow], i = C.illum;
  const moon = i > .972 ? 'Full moon' : i < .02 ? 'No moon' : i < .4 ? (C.moon.waxing ? 'New moon, growing' : 'Old moon') : i < .6 ? 'Half moon' : C.moon.waxing ? 'Moon nearly full' : 'Moon past full';
  return `${day}, ${part}. ${C.flurry > .5 ? 'Snow. ' : C.flurry ? 'A little snow. ' : C.snow > .8 ? 'Clear. ' : ''}${moon}${i > .02 && C.moon.alt < 0 ? ', not up' : ''}.`;
}
let capAt = '';
window.afterFrame = () => {
  const k = catAt(); catSpot.x = k[0]; catSpot.y = k[1] - 12;
  for (const s of spots) { const [x, y] = scr(s.x, s.y), w = Math.max(24, s.w * S * cam.z), h = Math.max(24, s.h * S * cam.z); s.b.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)`; s.b.style.width = w + 'px'; s.b.style.height = h + 'px'; const lit = !!isIn(s.u); if (s.lit !== lit) { s.lit = lit; s.b.classList.toggle('lit', lit); } }
  const d = document.getElementById('dial'); if (d) { const [a, b] = faceAngles(); $('hh').setAttribute('transform', `rotate(${a})`); $('mh').setAttribute('transform', `rotate(${b})`); }
  const s = caption(); if (s !== capAt) foot.textContent = capAt = s;
  const f = new Date(C.ms + FAST * 6e4), hr = Math.floor(f / 36e5); if (struck === null || wound !== struck.w) struck = { hr, w: wound }; else if (hr !== struck.hr) { struck.hr = hr; if (ac && $('bell').getAttribute('aria-pressed') === 'true') strike((f.getHours() + 11) % 12 + 1); }
};

/* looking along the river on a narrow screen; closing; keys */
let grab = null; const stage = $('stage');
stage.addEventListener('pointerdown', e => { dragged = false; grab = { x: e.clientX, h: home.x }; });
addEventListener('pointermove', e => { if (!grab || open) return; const d = e.clientX - grab.x; if (Math.abs(d) > 6) dragged = true; if (dragged) { const lim = Math.max(0, 940 - vw / 2 / S); home.x = clamp(grab.h - d / S, 960 - lim, 960 + lim); aim(); } });
addEventListener('pointerup', () => { grab = null; setTimeout(() => dragged = false, 0); });
cv.addEventListener('click', () => { if (!dragged) shut(); });
$('close').addEventListener('click', shut); addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });
addEventListener('resize', layout); addEventListener('hashchange', () => location.reload());
if (!windows.some(w => lampOn(w))) $('hint').textContent = C.sun > 0 ? 'Nobody’s lamps are lit yet. You can knock, or you can turn the church clock on.' : 'Everyone’s asleep. You can knock, or you can turn the church clock.';
layout(); requestAnimationFrame(frameLoop);
