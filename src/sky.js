/* ------------------------------------------------------------------
   THE SKY
   Real, for your date and hour, as seen from 55.6 north on whatever
   meridian your computer's clock keeps. Moon after Meeus (truncated),
   planets from JPL's approximate elements, stars from Hipparcos.
------------------------------------------------------------------- */
const RAD = Math.PI / 180, LAT = 55.6 * RAD;
const sin = Math.sin, cos = Math.cos, atan2 = Math.atan2;
const mod = (a, n) => ((a % n) + n) % n;
const LON = (() => { // standard-time meridian of this computer
  const y = new Date().getFullYear();
  return -Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset()) / 4;
})();
const jd = ms => ms / 864e5 + 2440587.5;
const cent = ms => (jd(ms) + 69 / 86400 - 2451545) / 36525;
const lst = ms => mod(280.46061837 + 360.98564736629 * (jd(ms) - 2451545) + LON, 360);

function eclToEq(lon, lat, T) {
  const e = (23.4393 - .013 * T) * RAD, l = lon * RAD, b = lat * RAD;
  return { ra: mod(atan2(sin(l) * cos(e) - Math.tan(b) * sin(e), cos(l)) / RAD, 360),
           dec: Math.asin(sin(b) * cos(e) + cos(b) * sin(e) * sin(l)) / RAD };
}
function horiz(ra, dec, ms) {
  const h = (lst(ms) - ra) * RAD, d = dec * RAD;
  const alt = Math.asin(sin(LAT) * sin(d) + cos(LAT) * cos(d) * cos(h));
  const az = atan2(-cos(d) * sin(h), sin(d) * cos(LAT) - cos(d) * cos(h) * sin(LAT));
  return { alt: alt / RAD, az: mod(az / RAD, 360) };
}
function sunAt(ms) {
  const T = cent(ms), M = (357.52911 + 35999.05029 * T) * RAD;
  const C = (1.914602 - .004817 * T) * sin(M) + .019993 * sin(2 * M) + .000289 * sin(3 * M);
  const lon = mod(280.46646 + 36000.76983 * T + C - .00569, 360);
  const q = eclToEq(lon, 0, T);
  return { lon, ...q, ...horiz(q.ra, q.dec, ms) };
}
const LT = [[0,0,1,0,6288774,-20905355],[2,0,-1,0,1274027,-3699111],[2,0,0,0,658314,-2955968],[0,0,2,0,213618,-569925],[0,1,0,0,-185116,48888],[0,0,0,2,-114332,-3149],[2,0,-2,0,58793,246158],[2,-1,-1,0,57066,-152138],[2,0,1,0,53322,-170733],[2,-1,0,0,45758,-204586],[0,1,-1,0,-40923,-129620],[1,0,0,0,-34720,108743],[0,1,1,0,-30383,104755],[2,0,0,-2,15327,10321],[0,0,1,2,-12528,0],[0,0,1,-2,10980,79661],[4,0,-1,0,10675,-34782],[0,0,3,0,10034,-23210],[4,0,-2,0,8548,-21636],[2,1,-1,0,-7888,24208],[2,1,0,0,-6766,30824],[1,0,-1,0,-5163,-8379],[1,1,0,0,4987,-16675],[2,-1,1,0,4036,-12831],[2,0,2,0,3994,-10445],[4,0,0,0,3861,-11650],[2,0,-3,0,3665,14403]];
const BT = [[0,0,0,1,5128122],[0,0,1,1,280602],[0,0,1,-1,277693],[2,0,0,-1,173237],[2,0,-1,1,55413],[2,0,-1,-1,46271],[2,0,0,1,32573],[0,0,2,1,17198],[2,0,1,-1,9266],[0,0,2,-1,8822],[2,-1,0,-1,8216],[2,0,-2,-1,4324],[2,0,1,1,4200],[2,1,0,-1,-3359]];
function moonAt(ms, sun = sunAt(ms)) {
  const T = cent(ms);
  const L = 218.3164477 + 481267.88123421 * T, D = (297.8501921 + 445267.1114034 * T) * RAD,
        M = (357.5291092 + 35999.0502909 * T) * RAD, m = (134.9633964 + 477198.8675055 * T) * RAD,
        F = (93.272095 + 483202.0175233 * T) * RAD;
  let l = 0, r = 0, b = 0;
  for (const [d, s, a, f, x, y] of LT) { const g = d * D + s * M + a * m + f * F; l += x * sin(g); r += y * cos(g); }
  for (const [d, s, a, f, x] of BT) b += x * sin(d * D + s * M + a * m + f * F);
  const lon = mod(L + l / 1e6, 360), lat = b / 1e6, dist = 385000.56 + r / 1000;
  const q = eclToEq(lon, lat, T), h = horiz(q.ra, q.dec, ms);
  h.alt -= Math.asin(6378 / dist) / RAD * cos(h.alt * RAD); // parallax: the Moon is close enough to matter
  const elong = Math.acos(cos(lat * RAD) * cos((lon - sun.lon) * RAD)) / RAD;
  return { lon, lat, dist, ...q, ...h, elong, illum: (1 - cos(elong * RAD)) / 2, waxing: mod(lon - sun.lon, 360) < 180 };
}
const PL = { // a, e, I, L, long.peri, node ; rates per century
  Earth: [1.00000261,.01671123,-.00001531,100.46457166,102.93768193,0, .00000562,-.00004392,-.01294668,35999.37244981,.32327364,0],
  Venus: [.72333566,.00677672,3.39467605,181.9790995,131.60246718,76.67984255, .0000039,-.00004107,-.0007889,58517.81538729,.00268329,-.27769418],
  Mars: [1.52371034,.0933941,1.84969142,-4.55343205,-23.94362959,49.55953891, .00001847,.00007882,-.00813131,19140.30268499,.44441088,-.29257343],
  Jupiter: [5.202887,.04838624,1.30439695,34.39644051,14.72847983,100.47390909, -.00011607,-.00013253,-.00183714,3034.74612775,.21252668,.20469106],
  Saturn: [9.53667594,.05386179,2.48599187,49.95424423,92.59887831,113.66242448, -.0012506,-.00050991,.00193609,1222.49362201,-.41897216,-.28867794] };
function helio(p, T) {
  const e = PL[p], v = i => e[i] + e[i + 6] * T;
  const a = v(0), ec = v(1), I = v(2) * RAD, w = (v(4) - v(5)) * RAD, O = v(5) * RAD, M = mod(v(3) - v(4), 360) * RAD;
  let E = M; for (let i = 0; i < 8; i++) E -= (E - ec * sin(E) - M) / (1 - ec * cos(E));
  const x = a * (cos(E) - ec), y = a * Math.sqrt(1 - ec * ec) * sin(E);
  return [(cos(w)*cos(O)-sin(w)*sin(O)*cos(I))*x+(-sin(w)*cos(O)-cos(w)*sin(O)*cos(I))*y,
          (cos(w)*sin(O)+sin(w)*cos(O)*cos(I))*x+(-sin(w)*sin(O)+cos(w)*cos(O)*cos(I))*y,
          sin(w)*sin(I)*x+cos(w)*sin(I)*y];
}
function planetAt(p, ms) {
  const T = cent(ms), a = helio(p, T), e = helio('Earth', T), x = a[0]-e[0], y = a[1]-e[1], z = a[2]-e[2];
  const lon = mod(atan2(y, x) / RAD + 1.397 * T, 360), q = eclToEq(lon, atan2(z, Math.hypot(x, y)) / RAD, T);
  return { lon, ...q, ...horiz(q.ra, q.dec, ms) };
}
const PLANETS = { Venus: [3.4, '255,250,235'], Jupiter: [3, '255,240,215'], Mars: [2.1, '255,178,128'], Saturn: [1.9, '245,225,180'] };
const ZOD = [[29,'the Fishes'],[53.5,'the Ram'],[90.4,'the Bull'],[118,'the Twins'],[138,'the Crab'],[174,'the Lion'],[218,'the Virgin'],[241,'the Scales'],[248,'the Scorpion'],[266.6,'the Serpent-Bearer'],[299.7,'the Archer'],[327.9,'the Sea-Goat'],[351.6,'the Water-Carrier'],[361,'the Fishes']];
const zodiac = l => ZOD.find(z => l < z[0])[1];

/* Prue's log is the one page in Oxter that is never the same twice. */
const NUM = n => ['no','one','two','three','four','five'][n] || String(n);
function prueLog(c) {
  const ms = c.ms, d = new Date(ms), out = [], pick = (a, k) => a[(c.day * 7 + k * 3) % a.length];
  const clock = t => { const x = new Date(t); return ((x.getHours() + 11) % 12 + 1) + '.' + String(x.getMinutes()).padStart(2, '0'); };
  if (c.flurry > .55) out.push(`<i>Cloud.</i> Snow, in fact. Went out to look at it anyway.`);
  const m = c.moon, pc = Math.round(m.illum * 100);
  if (pc < 3) out.push(`<i>Moon.</i> None. Good.`);
  else out.push(`<i>Moon.</i> ${pc} per cent, ${m.waxing ? 'and growing' : 'and going off'}. ${m.alt > 0 ? pc > 60 ? pick(['In the way.', 'Bright enough to read the gas bill by. Read the gas bill.', 'Showing off.'], 1) : pick(['Rather nice, actually. Do not tell anyone.', 'You can see the dark part too, if you’re patient with it.', 'No trouble.'], 1) : 'Not up. No complaints.'}`);
  const say = {
    Venus: ['Mistaken for a helicopter by Moffat.', 'Very bright. Very sure of itself.', 'Beautiful, and four hundred and sixty degrees.'],
    Jupiter: ['All four of the big moons, in a row, like buttons.', 'Steady as a nurse.', 'Doing nothing wrong.'],
    Mars: ['Red. Small. In a mood.', 'One keeps hoping.', 'The colour of the shed light, more or less.'],
    Saturn: ['Has its rings on.', 'Looked at it for an hour. Never gets old. I do.', 'Still the best thing up there. I’d not say so to the others.'] };
  Object.keys(say).forEach((p, i) => {
    const q = planetAt(p, ms);
    if (q.alt > 6) out.push(`<i>${p}.</i> Up, in ${zodiac(q.lon)}. ${pick(say[p], i)}`);
    else for (let k = 1; k <= 42; k++) if (planetAt(p, ms + k * 6e5).alt > 6 && sunAt(ms + k * 6e5).alt < -4) {
      out.push(`<i>${p}.</i> Due over the hill about ${clock(ms + k * 6e5)}. Will wait up.`); break; }
  });
  const fixed = [['Orion', 84, 0, 'Up on his feet. Winter, then.'], ['The Pleiades', 56.9, 24.1, 'Six without the glass. Used to be seven. Eyes.'], ['Vega', 279.2, 38.8, 'Overhead, or thereabouts, being blue.'], ['Arcturus', 213.9, 19.2, 'Orange. A good one to steer home by.']];
  let k = 0; for (const [n, ra, dec, s] of fixed) if (k < 2 && horiz(ra, dec, ms).alt > 18) { out.push(`<i>${n}.</i> ${s}`); k++; }
  return ['Prue Abara', 'her observing log, in pencil', `
<i>${d.getDate()} ${d.toLocaleString('en-GB', { month: 'long' })}. ${clock(ms)}, by a proper clock.</i>

${out.join('\n\n')}

<i>Also.</i> A light at the end house, ${c.settled ? 'most nights now. Have said nothing. Have aimed the telescope the other way.' : 'or there was on ' + ['Monday', 'Tuesday', 'Wednesday'][c.day % 3] + '. None of my business. I’ve one of my own to see to.'}`];
}
