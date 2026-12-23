// The town as a model on a table: a round piece of ground and every building. All motion happens in the shaders, from one number: the second of the film.
// film.js drives it. Other users: see film-api.md
(function (root) {
  'use strict';
  const HERE = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : '';
  const T = root.THREE, D = root.TownData, cl = (v, a, b) => Math.max(a, Math.min(b, v)), KM = 110574;
  const hash = i => { const v = Math.sin(i * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
  // the long loops live here, outside the async function, where the browser compiles them well
  function nearer(d, own, F, from, to, way) {
    const b = way * F, c = way * (F + 1), e = way * (F - 1), i0 = way > 0 ? 1 : F - 2; let j = from;
    for (let n = Math.abs(to - from); n > 0; n--) { let k = j * F + i0; for (let i = F - 2; i > 0; i--) { const v = d[k]; let m = v, o = -9, t = d[k - way] + 1; if (t < m) { m = t; o = own[k - way]; } t = d[k - b] + 1; if (t < m) { m = t; o = own[k - b]; } t = d[k - c] + 1.414; if (t < m) { m = t; o = own[k - c]; } t = d[k - e] + 1.414; if (t < m) { m = t; o = own[k - e]; } if (m < v) { d[k] = m; own[k] = o; } k += way; } j += way; }
  }
  function soften(d, w, F, from, to) { for (let j = from; j < to; j++) { for (let q = j * F + 1, e = j * F + F - 1; q < e; q++) { if (w[q] < 30) { d[q] = (w[q] * 4 + (w[q - 1] + w[q + 1] + w[q - F] + w[q + F]) * 2 + w[q - F - 1] + w[q - F + 1] + w[q + F - 1] + w[q + F + 1]) / 16; } } } }
  function whole(d, own, F) { nearer(d, own, F, 1, F - 1, 1); nearer(d, own, F, F - 2, 0, -1); for (let k = 0; k < 2; k++) { soften(d, d.slice(), F, 1, F - 1); } }
  // the same work beside the page, so nothing on the screen waits; if the browser does not allow it, here
  const spread = (d, own, F) => new Promise(done => {
    let w = null, url = '', over = false; const here = () => { if (over) { return; } over = true; if (w) { w.terminate(); } whole(d, own, F); done([d, own]); };
    try {
      url = URL.createObjectURL(new Blob([nearer, soften, whole, 'onmessage=e=>{const [d,o,F]=e.data;whole(d,o,F);postMessage([d,o],[d.buffer,o.buffer])}'].map(String).map(v => v + '\n'), { type: 'text/javascript' })); w = new Worker(url);
      w.onmessage = e => { if (over) { return; } over = true; w.terminate(); URL.revokeObjectURL(url); done(e.data); }; w.onerror = here; setTimeout(here, 6000); w.postMessage([d, own, F]);
    } catch (e) { here(); }
  });
  function leaves(shot, trees, j, step, FN, F, S, R, dist, near2, cell) {
    for (let i = step; i < FN - step; i += step) {
      let r = 0, g = 0, b = 0, bi = i, bj = j, lo = 999; const m = step * step; for (let y = 0; y < step; y++) { for (let x = 0; x < step; x++) { const q = ((j + y) * FN + i + x) * 4, l = shot[q] + shot[q + 1] + shot[q + 2]; r += shot[q]; g += shot[q + 1]; b += shot[q + 2]; if (l < lo) { lo = l; bi = i + x; bj = j + y; } } } r /= m; g /= m; b /= m;
      const green = g - (r * .55 + b * .45), dark = 1 - (r + g + b) / 765; if (green < 4.5 || g < b * 1.1 || dark < .5 || dark > .86) { continue; } const x = ((bi + .5) / FN * 2 - 1) * S, z = ((bj + .5) / FN * 2 - 1) * S; if (Math.hypot(x, z) > R * .985) { continue; } const fi = Math.floor((bj + .5) / FN * F) * F + Math.floor((bi + .5) / FN * F); if (dist[fi] * cell < 2.2) { continue; }
      const s = hash(i * 7 + j * 131); trees.push([x, z, (1.5 + s * 1.5 + Math.min(1.2, green * .05)), r / 255, g / 255, b / 255, s, near2[fi], hash(i + j * 77)]);
    }
  }
  const half = v => T.DataUtils.toHalfFloat(v), rest = () => new Promise(r => setTimeout(r, 0));
  // Wall colours by province: whitewash in the south and the islands, stone inland and in the north, lime plaster elsewhere. A guess at the usual look, not data
  const STONE = '01 05 09 15 20 22 24 26 27 31 32 33 34 36 37 39 40 42 44 47 48 49 50 19 16'.split(' '), WHITE = '02 04 06 07 10 11 13 14 18 21 23 29 35 38 41 30'.split(' ');
  const PAL = {
    stone: ['#cdb893', '#c4ab84', '#d6c4a1', '#bfa581', '#dccbaa', '#cbb08a', '#e2d3b4', '#c9b79a'], white: ['#f7f3ea', '#f3ecdd', '#faf7f0', '#efe5d0', '#f6efe2', '#f1e3c4', '#f8f5ee', '#ead9bb'],
    canary: ['#f8f4ea', '#f6efe0', '#f3dfb8', '#efc9a0', '#f7f3ea', '#e9b9a0', '#cfdcd6', '#f3ead6'], paint: ['#f4efe2', '#e6b95a', '#7fa9b8', '#d98a6a', '#f2e6cf', '#c96f55', '#9dbb8f', '#f0d58f'], slate: ['#efece2', '#d9d2c2', '#b9b0a0', '#e8e2d2', '#c9c0ae', '#f3f0e6', '#a9a193', '#e2dac6'],
    plain: ['#ead6b2', '#efe2c8', '#e2c79c', '#f1e6d2', '#dfbf95', '#e9d9bb', '#e6cba8', '#f2ead9'], slab: ['#e9dfcf', '#d9c3a5', '#c99a78', '#e4d6c0', '#cfa98a', '#efe8dc', '#d8cfc4', '#b98a6c']
  };
  const PAINTED = ['33021', '03139', '16078', '17079', '33055', '39020', '48017', '38028', '38033', '35021'], SLATE = ['27', '32', '24', '15'];   // towns known for painted houses; provinces where most old roofs are slate
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };

  const areaOf = r => { let a = 0; for (let i = 0, n = r.length / 2; i < n; i++) { const j = (i + 1) % n; a += r[i * 2] * r[j * 2 + 1] - r[j * 2] * r[i * 2 + 1]; } return a / 2; };
  const inside = (r, x, z) => { let k = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) { k = !k; } } return k; };
  function simple(r) {   // fewer corners: points that hardly bend the wall go
    const o = []; const n = r.length / 2; for (let i = 0; i < n; i++) { const x = r[i * 2], z = r[i * 2 + 1], k = o.length; if (k && Math.hypot(x - o[k - 2], z - o[k - 1]) < .35) { continue; } o.push(x, z); }
    for (let again = true; again && o.length > 8;) { again = false; for (let i = 0; i < o.length && o.length > 8; i += 2) { const L = o.length, a = (i + L - 2) % L, b = (i + 2) % L, dx = o[b] - o[a], dz = o[b + 1] - o[a + 1], l = Math.hypot(dx, dz) || 1; if (Math.abs((o[i] - o[a]) * dz - (o[i + 1] - o[a + 1]) * dx) / l < .28) { o.splice(i, 2); again = true; i -= 2; } } }
    return o;
  }
  function heightOf(b, city) {   // real floors when the data has them; if not, a guess from homes and ground, and the page says so
    if (b.floors) { return b.floors * 3 + .5; } const w = Math.sqrt(b.area), top = b.year && b.year < 1956 ? Math.min(city ? 6 : 3, 2 + w / 2.6) : Math.min(30, 3 + w * 1.05);
    if (b.use === '1_residential' || b.homes) { return 3.05 * (b.homes > 1 ? cl(Math.round(b.homes * 105 / Math.max(40, b.area)) + (b.homes > 5 ? 1 : 0), 2, Math.max(2, top)) : b.area < 260 ? 2 : 1.3) + .3; }
    return { '3_industrial': 7, '4_3_publicServices': 8, '4_1_office': 10, '4_2_retail': 5, '2_agriculture': 4, '5_ancillary': 2.7 }[b.use] || 3.2;
  }
  function reach(B) {   // how far the town goes: out from the centre while there are still enough houses
    const d = B.map(b => b.d).filter(v => v < 1500).sort((a, b) => a - b); if (!d.length) { return 300; }
    let best = 150, top = 0; d.forEach((r, n) => { const v = (n + 1) / Math.max(150, r); if (v > top && r < 700) { top = v; best = Math.max(150, r); } });
    const n = r => { let a = 0, e = d.length; while (a < e) { const m = (a + e) >> 1; if (d[m] <= r) { a = m + 1; } else { e = m; } } return a; }, core = n(best) / (best * best); let R = best, bad = 0;
    for (let r = best; r < 1180 && bad < 3; r += 50) { if ((n(r + 50) - n(r)) / ((r + 50) ** 2 - r * r) > core * .1) { R = r + 50; bad = 0; } else { bad++; } }
    return cl(Math.min(R * 1.12 + 25, d[Math.min(d.length - 1, 9000)] + 12), 230, 1250);
  }
  const usable = img => {   // the map service answers with an empty picture where it has nothing
    if (!img) { return null; } const c = document.createElement('canvas'); c.width = c.height = 24; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; let flat = 0;
    for (let i = 0; i < d.length; i += 4) { const lo = Math.min(d[i], d[i + 1], d[i + 2]); if (lo > 250 || d[i] + d[i + 1] + d[i + 2] < 6) { flat++; } } return flat > 576 * .45 ? null : img;
  };
  // Famous silhouettes, by municipality: what the towers of its great church or castle are like. Heights in metres, from what is published about each one; the place on the church is ours
  // n towers (1, 2 at the feet, 4 at the corners), h height, w width, top: spire needle dome belfry crenel cone flat; dome [height, radius] over the crossing
  const FAMOUS = {
    '09059': [[/catedral/i, { n: 2, h: 84, w: 9, top: 'needle', dome: [54, 8] }]], '24089': [[/catedral|santa mar.a de (regla|le.n)/i, { n: 2, h: 66, w: 9, top: 'needle' }], [/isidoro/i, { n: 1, h: 45, w: 7, top: 'cone' }]],
    '15078': [[/catedral/i, { n: 2, h: 74, w: 9, top: 'baroque', dome: [33, 7] }]], '40194': [[/catedral/i, { n: 1, h: 88, w: 11, top: 'dome', dome: [67, 9] }], [/alc.zar/i, { keep: 45 }]],
    '45168': [[/catedral/i, { n: 1, h: 92, w: 12, top: 'needle', dome: [45, 7] }], [/alc.zar/i, { corners: 45 }]], '50297': [[/pilar/i, { n: 4, h: 92, w: 8, top: 'baroque', dome: [80, 12] }], [/^la seo|salvador/i, { n: 1, h: 90, w: 8, top: 'baroque' }], [/aljafer/i, { keep: 25 }]],
    '37274': [[/catedral/i, { n: 1, h: 92, w: 12, top: 'dome', dome: [80, 10] }], [/clerec|esp.ritu santo/i, { n: 2, h: 50, w: 7, top: 'baroque', dome: [50, 8] }]], '41091': [[/catedral/i, { n: 1, h: 97, w: 14, top: 'giralda', dome: [40, 7] }]],
    '30030': [[/catedral/i, { n: 1, h: 93, w: 12, top: 'baroque' }]], '46250': [[/catedral|seu/i, { n: 1, h: 51, w: 11, top: 'flat', round: 8, dome: [40, 9] }]], '29067': [[/catedral|encarnaci/i, { n: 1, h: 84, w: 11, top: 'baroque' }]],
    '23050': [[/catedral/i, { n: 2, h: 62, w: 11, top: 'dome', dome: [50, 8] }]], '11012': [[/catedral/i, { n: 2, h: 56, w: 9, top: 'dome', dome: [52, 9] }]], '18087': [[/catedral/i, { n: 1, h: 57, w: 13, top: 'flat', dome: [45, 11] }]],
    '14021': [[/mezquita|catedral/i, { n: 1, h: 54, w: 10, top: 'baroque', dome: [34, 9], low: 11 }]], '05019': [[/catedral/i, { n: 1, h: 43, w: 11, top: 'crenel' }]], '27028': [[/catedral/i, { n: 2, h: 46, w: 7, top: 'cone' }]],
    '33044': [[/catedral|salvador/i, { n: 1, h: 80, w: 10, top: 'needle' }]], '31201': [[/catedral/i, { n: 2, h: 50, w: 8, top: 'baroque', dome: [35, 5] }]], '49275': [[/catedral/i, { n: 1, h: 45, w: 11, top: 'crenel', dome: [32, 7] }]],
    '06015': [[/catedral/i, { n: 1, h: 41, w: 11, top: 'crenel' }]], '10067': [[/catedral/i, { n: 1, h: 40, w: 9, top: 'dome' }]], '10148': [[/catedral/i, { n: 1, h: 38, w: 9, top: 'belfry', dome: [30, 6] }]], '19257': [[/catedral/i, { n: 2, h: 41, w: 9, top: 'crenel', dome: [32, 5] }], [/castillo/i, { corners: 22 }]],
    '16078': [[/catedral/i, { n: 1, h: 41, w: 7, top: 'flat' }]], '34120': [[/catedral/i, { n: 1, h: 55, w: 9, top: 'belfry' }]], '26089': [[/redonda/i, { n: 2, h: 60, w: 8, top: 'baroque' }], [/palacio/i, { n: 1, h: 46, w: 7, top: 'needle' }]], '26138': [[/catedral/i, { n: 1, h: 69, w: 8, top: 'baroque' }]],
    '22125': [[/catedral/i, { n: 1, h: 45, w: 9, top: 'flat' }]], '25120': [[/seu vella/i, { n: 1, h: 60, w: 10, top: 'flat', round: 8, dome: [38, 7] }]], '17079': [[/catedral/i, { n: 1, h: 67, w: 10, top: 'dome' }], [/feliu/i, { n: 1, h: 58, w: 8, top: 'needle' }]], '43148': [[/catedral/i, { n: 1, h: 55, w: 11, top: 'flat', round: 8, dome: [35, 7] }]],
    '08019': [[/^bas.lica de la sagrada fam|^templ.*sagrada fam/i, { n: 4, h: 112, w: 8, top: 'needle', dome: [150, 9] }], [/catedral de (la santa|barc)|^catedral/i, { n: 2, h: 54, w: 8, top: 'flat', dome: [70, 5] }]], '07040': [[/catedral|la seu/i, { n: 2, h: 58, w: 6, top: 'needle' }], [/bellver/i, { keep: 33 }]],
    '44216': [[/catedral/i, { n: 1, h: 46, w: 8, top: 'belfry', dome: [32, 5] }], [/mart.n/i, { n: 1, h: 40, w: 7, top: 'crenel' }], [/salvador/i, { n: 1, h: 40, w: 7, top: 'crenel' }]], '50067': [[/santa mar.a/i, { n: 1, h: 72, w: 9, top: 'needle', round: 8, dome: [40, 7] }], [/andr.s/i, { n: 1, h: 45, w: 7, top: 'needle', round: 8 }]], '50251': [[/catedral/i, { n: 1, h: 48, w: 8, top: 'baroque', dome: [35, 6] }]],
    '41039': [[/santa mar.a/i, { n: 1, h: 54, w: 8, top: 'needle' }], [/juan/i, { n: 1, h: 50, w: 7, top: 'needle' }], [/gil/i, { n: 1, h: 45, w: 7, top: 'needle' }]], '02003': [[/catedral/i, { n: 1, h: 40, w: 9, top: 'flat' }]], '48020': [[/catedral de santiago/i, { n: 1, h: 64, w: 8, top: 'needle' }], [/bego/i, { n: 1, h: 56, w: 8, top: 'needle' }]],
    '01059': [[/mar.a inmaculada|nueva/i, { n: 0, h: 0 }], [/santa mar.a/i, { n: 1, h: 63, w: 9, top: 'needle' }], [/miguel/i, { n: 1, h: 45, w: 8, top: 'needle' }]], '20069': [[/buen pastor|artzain/i, { n: 1, h: 75, w: 8, top: 'needle' }], [/santa mar.a/i, { n: 2, h: 36, w: 6, top: 'dome' }]], '24008': [[/catedral/i, { n: 2, h: 67, w: 9, top: 'spire' }], [/episcopal|gaud/i, { keep: 30 }]],
    '47186': [[/catedral/i, { n: 1, h: 70, w: 10, top: 'dome' }], [/antigua/i, { n: 1, h: 45, w: 6, top: 'needle' }]], '47114': [[/castillo/i, { keep: 34 }]], '09134': [[/castillo/i, { keep: 24, rock: 1 }]], '40057': [[/castillo/i, { keep: 26, corners: 20 }]], '22149': [[/castillo/i, { keep: 22, round: 1 }]], '31191': [[/palacio|castillo/i, { keep: 40, corners: 28 }]],
    '12089': [[/castell|castillo/i, { keep: 20 }]], '47085': [[/mota/i, { keep: 40 }]], '03018': [[/consuelo|consol/i, { n: 1, h: 30, w: 5, top: 'belfry', dome: [32, 7], blue: 1 }]], '29084': [[/mayor|encarnaci/i, { n: 1, h: 32, w: 6, top: 'belfry' }]], '11020': [[/catedral/i, { n: 1, h: 45, w: 8, top: 'belfry', dome: [40, 8] }]], '04013': [[/catedral/i, { n: 1, h: 35, w: 9, top: 'crenel' }], [/alcazaba/i, { keep: 18 }]],
    '35016': [[/catedral/i, { n: 2, h: 50, w: 7, top: 'dome', dome: [38, 6] }]], '38023': [[/concepci/i, { n: 1, h: 28, w: 5, top: 'dome', dome: [30, 5] }], [/catedral/i, { n: 2, h: 35, w: 5, top: 'dome', dome: [33, 6] }]], '39075': [[/catedral/i, { n: 1, h: 32, w: 8, top: 'crenel' }]], '39020': [[/santa mar.a/i, { n: 2, h: 32, w: 7, top: 'flat' }]], '08127': [[/bas.lica|abadia|montserrat/i, { n: 1, h: 36, w: 6, top: 'belfry' }]],
    '28079': [[/almudena/i, { n: 2, h: 62, w: 9, top: 'baroque', dome: [73, 10] }], [/francisco el grande/i, { n: 0, h: 0, dome: [58, 17] }]], '28131': [[/bas.lica|monasterio|lorenzo de el escorial/i, { n: 2, h: 72, w: 10, top: 'dome', dome: [92, 11] }]], '43155': [[/catedral/i, { n: 1, h: 30, w: 9, top: 'flat' }]], '36055': [[/catedral/i, { n: 2, h: 32, w: 9, top: 'crenel' }]], '32054': [[/catedral/i, { n: 1, h: 40, w: 9, top: 'flat', dome: [34, 6] }]], '27030': [[/catedral|asunci/i, { n: 2, h: 32, w: 7, top: 'dome' }]], '42043': [[/catedral/i, { n: 1, h: 72, w: 9, top: 'dome' }]], '42173': [[/pedro/i, { n: 1, h: 34, w: 7, top: 'belfry' }]]
  };
  let marks = {};
  async function streetsOf(id) { const k = 'st' + (String(id).includes('-') ? 'v' : '') + '-' + String(id).slice(0, 2); try { marks[k] = marks[k] || await fetch(HERE + 'marks/' + k + '.json').then(r => r.ok ? r.json() : {}); return marks[k][id] || []; } catch (e) { return []; } }
  async function landmarks(c) {   // churches, castles, town halls and bullrings of OpenStreetMap, cut in squares of half a degree
    const all = []; for (const la of new Set([Math.floor((c.lat - .012) * 2), Math.floor((c.lat + .012) * 2)])) { for (const lo of new Set([Math.floor((c.lon - .016) * 2), Math.floor((c.lon + .016) * 2)])) { const k = la + '_' + lo; try { marks[k] = marks[k] || await fetch(HERE + 'marks/' + k + '.json').then(r => r.ok ? r.json() : []); all.push(...marks[k]); } catch (e) { /* no landmarks here */ } } }
    return all;
  }

  // ---------- shaders shared by everything
  const HEAD = `
    uniform float uSec,uPaper,uGrey,uFull,uS,uR,uNight,uSettle,uPick,uRank,uHaze,uEnd,uPx,uPr; uniform vec3 uSun,uSunCol,uSkyCol,uGroundCol,uFog; uniform mat4 uShM; uniform vec4 uVeil; uniform vec4 uWave,uSee; uniform vec3 uEyeP; uniform vec2 uCore;
    float h1(float n){ return fract(sin(n*12.9898+4.1)*43758.5453); }
    float h2(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
    // how far an age has reached this place: each one runs out from the old centre like water in paper
    float turn(float at,vec2 p,float soft){ return smoothstep(0.,1.,(uSec-at-length(p-uCore)/uR*1.5-(noise(p/uR*9.)-.5)*.7)/soft); }`;
  const HOUSE = `uniform highp sampler2D uB; uniform float uSeeY,uBare; ivec2 at(int id,int k){ int n=id*4+k; return ivec2(n%1024,n/1024); }
    float spring(float t){ return t<=0.?0.:1.-exp(-4.6*t)*cos(7.6*t); }`;
  const LIGHT = `
    uniform highp sampler2DShadow uSh; uniform float uShOn,uBias; in vec4 vS; in float vD;
    float shade(float nl){ vec3 q=vS.xyz*.5+.5; if(uShOn<.5||q.x<.002||q.x>.998||q.y<.002||q.y>.998||q.z>.999) return 1.; q.z-=uBias*(.5+1.1*(1.-nl)); vec2 e=vec2(1.6/float(textureSize(uSh,0).x));
      return .2*(texture(uSh,q)+texture(uSh,q+vec3(-e.x*.4,-e.y,0))+texture(uSh,q+vec3(e.x,-e.y*.4,0))+texture(uSh,q+vec3(-e.x,e.y*.4,0))+texture(uSh,q+vec3(e.x*.4,e.y,0))); }
    vec3 lit(vec3 c,vec3 n,float sh){ c*=c; float nl=max(0.,dot(n,uSun)); vec3 l=uSunCol*nl*sh+mix(uGroundCol,uSkyCol,n.y*.5+.5); return c*l; }
    vec3 finish(vec3 c){ float m=max(c.r,max(c.g,c.b)); c*=m>.8?(.8+.2*(1.-exp(-(m-.8)*5.*.6)))/m:1.; c=sqrt(max(c,0.)); float f=1.-exp(-vD*vD*uHaze); c=mix(c,uFog,f);
      // the sky comes down softly behind the year
      vec2 g=gl_FragCoord.xy/uVeil.zw; float v=uVeil.x>0.?smoothstep(1.-uVeil.x*1.35,1.-uVeil.x*.55,g.y):0.; if(uVeil.y>0.) v=max(v,1.-smoothstep(uVeil.y*.6,uVeil.y*1.25,g.x)); return mix(c,uFog,v*.9); }`;

  async function build(canvas, id, tell, opt) {
    opt = opt || {}; tell(.04); const all = await D.buildings(id); tell(.3);
    const c = opt.at || D.centre(all), kx = Math.cos(c.lat * Math.PI / 180) * 111320, X = lon => (lon - c.lon) * kx, Z = lat => (c.lat - lat) * KM;
    for (const b of all) { b.x = X(b.lon); b.z = Z(b.lat); b.d = Math.hypot(b.x, b.z); }
    all.sort((a, b) => a.d - b.d); const R = cl(c.R || reach(all), 200, 1500), list = all.filter(b => b.d < R - 10 && b.floors !== 0).slice(0, 12000);
    const S = R * 1.02, box = { w: c.lon - S / kx, e: c.lon + S / kx, s: c.lat - S / KM, n: c.lat + S / KM }, inner = .42, ib = { w: c.lon - S * inner / kx, e: c.lon + S * inner / kx, s: c.lat - S * inner / KM, n: c.lat + S * inner / KM };
    const flat = async i => i && root.createImageBitmap ? (i.decode ? i.decode().catch(() => null) : Promise.resolve()).then(() => createImageBitmap(i, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' })).then(b => { b.turned = true; return b; }).catch(() => i) : i;   // unpacked away from the page's own thread: no stop in the film
    const safe = p => Promise.resolve(p).then(flat).then(usable).catch(() => null), late = (p, ms) => Promise.race([p, new Promise(r => setTimeout(() => r(null), ms))]);
    const fine = m => Math.round(cl(2 * S / m, 200, 1600)), P = { drawn: safe(D.picture('drawn', box, fine(2.1))), map: safe(D.picture('map', box, fine(1.4))), small: safe(D.picture('today', box, 1024)), close0: S > 340 ? safe(D.picture('today', ib, 1024)) : Promise.resolve(null) };
    let got = 0; Object.values(P).forEach(p => p.then(() => tell(.3 + ++got * .12)));
    const [up, first, small, signs, close0, roads] = await Promise.all([late(D.relief(box).catch(() => null), 7000), late(P.drawn.then(i => i || P.map), 7000), late(P.small, 9000), landmarks(c), late(P.close0, 7000), late(streetsOf(id), 4000)]); tell(.7);
    const base = up ? up(c.lon, c.lat) : 0, raw = (x, z) => up ? (up(c.lon + x / kx, c.lat - z / KM) - base) * 1.2 : 0;
    // one height grid for everything, so that no house floats
    const GN = 256, HG = new Float32Array((GN + 1) * (GN + 1)); for (let j = 0; j <= GN; j++) { for (let i = 0; i <= GN; i++) { HG[j * (GN + 1) + i] = raw((i / GN * 2 - 1) * S, (j / GN * 2 - 1) * S); } }
    const ground = (x, z) => { const u = cl((x / S + 1) / 2 * GN, 0, GN - .001), v = cl((z / S + 1) / 2 * GN, 0, GN - .001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * (GN + 1) + i; return (HG[k] * (1 - a) + HG[k + 1] * a) * (1 - b) + (HG[k + GN + 1] * (1 - a) + HG[k + GN + 2] * a) * b; };
    await rest();

    // ---------- the houses as rings in metres, and a drawing of which house stands on each metre
    const FN = 1024, own = new Int32Array(FN * FN).fill(-1), px = v => (v / S + 1) / 2 * FN; let tick = performance.now(); const breathe = async () => { if (performance.now() - tick > 14) { await rest(); tick = performance.now(); } };
    list.forEach((b, i) => { b.i = i; });
    for (const b of list) {
      b.rings = b.polys.map(p => p.map(r => { const o = []; for (let k = 0; k < r.length; k += 2) { o.push(X(r[k]), Z(r[k + 1])); } return simple(o); }).filter(r => r.length > 5)).filter(p => p.length && Math.abs(areaOf(p[0])) > 2);
      b.area = 0; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of b.rings) { b.area += Math.abs(areaOf(p[0])); for (let k = 0; k < p[0].length; k += 2) { x0 = Math.min(x0, p[0][k]); x1 = Math.max(x1, p[0][k]); z0 = Math.min(z0, p[0][k + 1]); z1 = Math.max(z1, p[0][k + 1]); } }
      b.x = (x0 + x1) / 2; b.z = (z0 + z1) / 2; b.rad = Math.hypot(x1 - x0, z1 - z0) / 2;
      for (const p of b.rings) { let a = 1e9, e = -1e9; for (let k = 1; k < p[0].length; k += 2) { a = Math.min(a, p[0][k]); e = Math.max(e, p[0][k]); }
        for (let j = Math.max(0, Math.floor(px(a))); j <= Math.min(FN - 1, Math.floor(px(e))); j++) { const z = ((j + .5) / FN * 2 - 1) * S, h = []; for (const r of p) { for (let k = 0, q = r.length - 2; k < r.length; q = k, k += 2) { if ((r[k + 1] > z) !== (r[q + 1] > z)) { h.push(px((r[q] - r[k]) * (z - r[k + 1]) / (r[q + 1] - r[k + 1]) + r[k])); } } } h.sort((m, n) => m - n); for (let k = 0; k + 1 < h.length; k += 2) { for (let i = Math.max(0, Math.ceil(h[k] - .5)); i < Math.min(FN, h[k + 1] - .5); i++) { own[j * FN + i] = b.i; } } } }
      await breathe();
    }
    const owner = (x, z) => { const i = Math.floor(px(x)), j = Math.floor(px(z)); return i < 0 || j < 0 || i >= FN || j >= FN ? -1 : own[j * FN + i]; };
    // today's photo tells which roofs are tile and where the trees are
    let shot = null; if (small) { const k = document.createElement('canvas'); k.width = k.height = FN; const g = k.getContext('2d', { willReadFrequently: true }); if (small.turned) { g.translate(0, FN); g.scale(1, -1); } g.drawImage(small, 0, 0, FN, FN); shot = g.getImageData(0, 0, FN, FN).data; }
    const mean = new Float32Array(list.length * 4); if (shot) { for (let i = 0; i < own.length; i++) { const o = own[i]; if (o >= 0) { mean[o * 4] += shot[i * 4]; mean[o * 4 + 1] += shot[i * 4 + 1]; mean[o * 4 + 2] += shot[i * 4 + 2]; mean[o * 4 + 3]++; } } }

    // ---------- landmarks: the building under the point, or the closest one within 18 m
    const near = (x, z, far) => { let o = owner(x, z); if (o >= 0) { return list[o]; } let best = null, d = far; for (const b of list) { if (Math.hypot(b.x - x, b.z - z) > d + b.rad) { continue; } for (const p of b.rings) { for (let k = 0; k < p[0].length; k += 2) { const e = Math.hypot(p[0][k] - x, p[0][k + 1] - z); if (e < d) { d = e; best = b; } } } } return best; };
    const extra = [], places = [], parts = [], full = String(id).slice(0, 5), recipe = (n, ok) => { const r = (FAMOUS[full] || []).find(v => v[0].test(n || '') && ok(v[1])); return r && r[1]; };
    // a parish of a new district: hardly an old house round it, though the town has old houses elsewhere; or flats over it. Hermitages, convents and cathedrals are never taken for new
    const dated = list.filter(b => b.year), aged = dated.filter(b => b.year <= 1945).length / Math.max(1, dated.length), young = (b, n2) => { if (b.homes > 1 || /centro parroquial|sal[oó]n|local/i.test(n2)) { return true; } if (/ermita|convento|monasterio|catedral|colegiata|santuario|castillo|castell|torre|abad[ií]a|cartuja/i.test(n2)) { return false; } let k = 0, o = 0; for (const q of dated) { if (q !== b && Math.hypot(q.x - b.x, q.z - b.z) < 90) { k++; if (q.year <= 1945) { o++; } } } return k > 3 && o / k < .12 && (aged > .15 || Math.hypot(b.x, b.z) > R * .3); };
    for (const row of signs) {
      const [la, lo, kind, name, more] = row, x = X(lo), z = Z(la); if (Math.hypot(x, z) > R * (kind === 'w' || kind === 'v' ? 1.6 : .985)) { continue; }
      if (kind === 's') { places.push({ x, z, name, kind: more || 's' }); continue; } if ('wvtmlqr'.includes(kind)) { extra.push({ kind, x, z, name: name || '', row }); continue; } if (kind === 'p') { parts.push({ kind, x, z, name: '', row }); continue; }
      const b = near(x, z, 14); if (!b && kind === 'k' && Array.isArray(more)) { extra.push({ kind: 'w', x, z, name: name || '', row: [la, lo, 'w', name, 9, 2.4, more] }); continue; } if (b && (b.homes < 3 || (kind === 'c' && b.homes < 9 && b.area > 400)) && (!b.mark || (kind === 'c' && b.mark !== 'c'))) {
        b.mark = kind; b.name = name || ''; b.how = recipe(name, v => kind === 'c' ? 'n' in v : !('n' in v)) || null;
        // the register often gives a church the year of a repair: without a second source for a late year it stands from the start, and the page says so
        if (!b.why && !b.mon && 'ck'.includes(kind) && b.year > 1900 && !(more >= 1900) && !young(b, name || '')) { b.yearDoubt = true; }
      }
    }
    // great churches and castles that somebody has already measured part by part
    for (const e of parts) { const b = near(e.x, e.z, 6); if (b && (b.mark === 'c' || b.mark === 'k')) { b.done = (b.done || 0) + 1; e.of = b; extra.push(e); } }
    for (const e of parts) { if (e.of && e.of.done < 3) { e.of.done = 0; } }
    for (let k = extra.length - 1; k >= 0; k--) { const e = extra[k]; if ((e.kind === 'p' && !e.of.done) || (e.kind === 't' && (b => b && b.mark === 'c')(near(e.x, e.z, 7)))) { extra.splice(k, 1); } }
    extra.forEach((e, k) => { e.i = list.length + k; });
    await rest(); tell(.76);

    // ---------- geometry: 20 bytes a corner. Everything about a house itself sits in a small table that the shader reads
    let cap = 1 << 18, pos = new Int16Array(cap * 4), nor = new Int8Array(cap * 4), wuv = new Int16Array(cap * 2), ids = new Uint16Array(cap * 2), n = 0; const idx = [];
    const HX = 32767 / (S * 1.05), HY = 32767 / 160;
    const put = (x, y, z, L, nx, ny, nz, kind, u, v, id) => {
      if (n === cap) { cap *= 2; const w = (A, k) => { const o = new A.constructor(cap * k); o.set(A); return o; }; pos = w(pos, 4); nor = w(nor, 4); wuv = w(wuv, 2); ids = w(ids, 2); }
      pos[n * 4] = x * HX; pos[n * 4 + 1] = Math.min(32767, y * HY); pos[n * 4 + 2] = z * HX; pos[n * 4 + 3] = Math.min(32767, L * 100); nor[n * 4] = nx * 127; nor[n * 4 + 1] = ny * 127; nor[n * 4 + 2] = nz * 127; nor[n * 4 + 3] = kind; wuv[n * 2] = cl(u * 50, -32767, 32767); wuv[n * 2 + 1] = cl(v * 50, -32767, 32767); ids[n * 2] = id; return n++;
    };
    const TW = 1024, TH = Math.ceil((list.length + extra.length) * 4 / TW) || 1, tab = new Float32Array(TW * TH * 4), set = (i, k, a, b, c2, d) => { const o = (i * 4 + k) * 4; tab[o] = a; tab[o + 1] = b; tab[o + 2] = c2; tab[o + 3] = d; };
    const prov = String(id).slice(0, 2), style = PAINTED.includes(full) ? PAL.paint : prov === '35' || prov === '38' ? PAL.canary : SLATE.includes(prov) ? PAL.slate : STONE.includes(prov) ? PAL.stone : WHITE.includes(prov) ? PAL.white : PAL.plain;
    const ends = new Uint32Array(list.length); const V2 = r => { const o = []; for (let k = 0; k < r.length; k += 2) { o.push(new T.Vector2(r[k], r[k + 1])); } return o; };
    const quad = (x0, z0, x1, z1, y0a, y0b, y1a, y1b, nx, nz, kind, u0, u1, L, id2) => { const a = put(x0, y0a, z0, L, nx, 0, nz, kind, u0, y0a, id2), b = put(x1, y0b, z1, L, nx, 0, nz, kind, u1, y0b, id2), e = put(x1, y1b, z1, L, nx, 0, nz, kind, u1, y1b, id2), f = put(x0, y1a, z0, L, nx, 0, nz, kind, u0, y1a, id2); idx.push(a, b, e, a, e, f); };
    const boxAt = (cx, cz, ax, az, w, d, y0, y1, kind, id2) => { const q = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([a, b]) => [cx + a * ax - b * az, cz + a * az + b * ax]); for (let k = 0; k < 4; k++) { const [x0, z0] = q[k], [x1, z1] = q[(k + 1) % 4], l = Math.hypot(x1 - x0, z1 - z0); quad(x0, z0, x1, z1, y0, y0, y1, y1, (z1 - z0) / l, -(x1 - x0) / l, kind, 0, l, l, id2); } return q; };
    const lid = (q, y, kind, id2) => { const v = q.map(([x, z]) => put(x, y, z, 0, 0, 1, 0, kind, x, z, id2)); idx.push(v[0], v[1], v[2], v[0], v[2], v[3]); };
    const cone = (q, y, top, kind, id2) => { const cx = (q[0][0] + q[2][0]) / 2, cz = (q[0][1] + q[2][1]) / 2; for (let k = 0; k < 4; k++) { const [x0, z0] = q[k], [x1, z1] = q[(k + 1) % 4], l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l, nz = -(x1 - x0) / l, a = put(x0, y, z0, 0, nx * .7, .7, nz * .7, kind, 0, 0, id2), b = put(x1, y, z1, 0, nx * .7, .7, nz * .7, kind, l, 0, id2), e = put(cx, top, cz, 0, nx * .7, .7, nz * .7, kind, l / 2, 4, id2); idx.push(a, b, e); } };

    // free faces and the shapes made of them: prisms, domes, battlements, walls that follow the ground
    const face = (p, kind, id2, cx, cz, L, u) => { const [a, b, c2] = p, ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c2[0] - a[0], vy = c2[1] - a[1], vz = c2[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-6) { return; } let mx = 0, mz = 0; for (const q of p) { mx += q[0] / p.length; mz += q[2] / p.length; } const s = (nx * (mx - cx) + nz * (mz - cz)) + (Math.abs(ny) > l * .97 ? ny * 1e4 : 0) < 0 ? -1 / l : 1 / l; nx *= s; ny *= s; nz *= s; const v = p.map((q, k) => put(q[0], q[1], q[2], L || 0, nx, ny, nz, kind, u ? u[k] : k === 1 || k === 2 ? Math.hypot(ux, uz) : 0, q[1], id2)); for (let k = 2; k < v.length; k++) { idx.push(v[0], v[k - 1], v[k]); } };
    const gon = (cx, cz, r, n2, rot) => { const o = []; for (let k = 0; k < n2; k++) { const a = rot + k / n2 * Math.PI * 2; o.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } return o; };
    const prism = (A, B2, y0, y1, kind, id2, cx, cz) => { for (let k = 0; k < A.length; k++) { const w = (k + 1) % A.length; face(B2[k] === B2[w] || Math.hypot(B2[k][0] - B2[w][0], B2[k][1] - B2[w][1]) < .02 ? [[A[k][0], y0, A[k][1]], [A[w][0], y0, A[w][1]], [B2[k][0], y1, B2[k][1]]] : [[A[k][0], y0, A[k][1]], [A[w][0], y0, A[w][1]], [B2[w][0], y1, B2[w][1]], [B2[k][0], y1, B2[k][1]]], kind, id2, cx, cz); } };
    const top2 = (A, y, kind, id2) => face(A.map(([x, z]) => [x, y, z]), kind, id2, 0, 0);
    const teeth = (A, y, id2, closed, gap) => { gap = gap || 2.2; for (let k = 0; k < A.length - (closed ? 0 : 1); k++) { const a = A[k], b = A[(k + 1) % A.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n2 = Math.floor(l / gap); if (!n2) { continue; } const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, ya = a.length > 2 ? a[2] : y, yb = b.length > 2 ? b[2] : y; for (let q = 0; q < n2; q++) { const t = (q + .5) / n2, h = ya + (yb - ya) * t; lid(boxAt(a[0] + dx * l * t, a[1] + dz * l * t, dx, dz, gap * .28, .28, h - .1, h + 1.1, 10, id2), h + 1.1, 10, id2); } } };
    const dome = (cx, cz, r, y0, h, kind, id2) => { const n2 = 14, N2 = 5; let A = gon(cx, cz, r, n2, 0); for (let k = 1; k <= N2; k++) { const a = k / N2 * Math.PI / 2, B2 = gon(cx, cz, r * Math.cos(a) + (k === N2 ? 0 : 0), n2, 0); prism(A, B2, y0 + h * Math.sin((k - 1) / N2 * Math.PI / 2), y0 + h * Math.sin(a), kind, id2, cx, cz); A = B2; } const q = gon(cx, cz, r * .14, 6, 0); prism(q, q, y0 + h * .96, y0 + h * 1.18, 6, id2, cx, cz); prism(q, gon(cx, cz, .01, 6, 0), y0 + h * 1.18, y0 + h * 1.42, kind, id2, cx, cz); };
    // one tower: square, eight-sided or round, with its crown. h is the height of the very top over the ground
    const tower = (cx, cz, w, h, o, id2, ax, az) => {
      const n2 = o.round || 4, rot = n2 === 4 ? Math.atan2(az, ax) + Math.PI / 4 : 0, k4 = n2 === 4 ? Math.SQRT2 : 1, ring = r => gon(cx, cz, r * k4, n2, rot), r = w / 2, dark = o.blue ? 14 : 11, box3 = (f, y0, y1, kind) => { const q = ring(r * f); prism(q, q, y0, y1, kind, id2, cx, cz); return q; }, open = (f, y0, y1) => { const q = ring(r * f); for (let k = 0; k < q.length; k++) { const a = q[k], b = q[(k + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); quad(a[0], a[1], b[0], b[1], y0, y0, y1, y1, (b[1] - a[1]) / l * -1, (b[0] - a[0]) / l, 8, 0, l, l, id2); } };
      const cap = { needle: .36, spire: .3, baroque: .3, giralda: .34, dome: .2, belfry: .12, cone: .16, crenel: 0, flat: 0 }[o.top] || 0, body = h * (1 - cap), bell = Math.min(body * .24, w * 1.15); box3(1, 0, body - bell, 4); top2(box3(1.1, body - bell - .5, body - bell, 6), body - bell, 6, id2);
      if (o.top === 'crenel' || o.top === 'flat') { const q = box3(1, body - bell, body, 4), e = box3(1.08, body - .9, body, 6); top2(e, body, 6, id2); if (o.top === 'crenel') { teeth(q, body, id2, true, Math.max(1.6, w / 4)); } return; }
      open(.94, body - bell, body); const e = box3(1.08, body, body + .7, 6); top2(e, body + .7, 6, id2); const y = body + .7, H2 = h - y;
      if (o.top === 'needle' || o.top === 'spire' || o.top === 'cone' || o.top === 'belfry') { const q = gon(cx, cz, r * (o.top === 'needle' ? .86 : 1) * (o.top === 'needle' ? 1 : k4), o.top === 'needle' ? 8 : n2, o.top === 'needle' ? Math.PI / 8 : rot); prism(q, gon(cx, cz, .05, q.length, o.top === 'needle' ? Math.PI / 8 : rot), y, h, o.top === 'needle' ? 10 : o.top === 'spire' ? 11 : 12, id2, cx, cz); if (o.top === 'needle') { for (const [a, b] of ring(r * .92)) { const p = gon(a, b, r * .16, 4, 0); prism(p, gon(a, b, .02, 4, 0), y, y + H2 * .3, 10, id2, a, b); } } }
      else if (o.top === 'dome') { dome(cx, cz, r * .86, y, H2 / 1.42, dark, id2); }
      else { const y1 = y + H2 * .34, y2 = y1 + H2 * .3; const g8 = f => gon(cx, cz, r * f, 8, Math.PI / 8); prism(g8(.82), g8(.82), y, y1, 6, id2, cx, cz); prism(g8(.92), g8(.55), y1, y1 + H2 * .1, 10, id2, cx, cz); prism(g8(.5), g8(.5), y1, y2, 6, id2, cx, cz); prism(g8(.56), g8(.02), y2, h, o.top === 'giralda' ? 10 : dark, id2, cx, cz); }
    };
    // a wall of a town or a castle: its line, its height, its width, with battlements on both edges and the walk on top
    const rampart = (P, h, w, base, id2, plain) => {
      const Q2 = []; for (let k = 0; k + 1 < P.length; k++) { const a = P[k], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(l / 9)); for (let q = 0; q < m; q++) { Q2.push([a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m]); } } const shut = P.length > 3 && Math.hypot(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) < .5; if (!shut) { Q2.push(P[P.length - 1]); } const M = Q2.length; if (M < 2) { return; }
      const g = Q2.map(([x, z]) => ground(cl(x, -S, S), cl(z, -S, S))), y = Q2.map((_, k) => { let v = 0, c2 = 0; for (let q = -2; q <= 2; q++) { const j = shut ? (k + q + M) % M : cl(k + q, 0, M - 1); v += g[j]; c2++; } return Math.max(v / c2, g[k]) + h - base; }), L2 = [], R2 = [];
      for (let k = 0; k < M; k++) { const a = Q2[shut ? (k + M - 1) % M : Math.max(0, k - 1)], b = Q2[shut ? (k + 1) % M : Math.min(M - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * w / 2, nz = (b[0] - a[0]) / l * w / 2; L2.push([Q2[k][0] + nx, Q2[k][1] + nz, y[k]]); R2.push([Q2[k][0] - nx, Q2[k][1] - nz, y[k]]); }
      for (let k = 0; k < (shut ? M : M - 1); k++) { const q = (k + 1) % M, f0 = Math.max(0, Math.min(g[k], g[q]) - base - 2.5); if (Math.hypot(Q2[k][0], Q2[k][1]) > R * .985 || Math.hypot(Q2[q][0], Q2[q][1]) > R * .985) { continue; } const mx = (Q2[k][0] + Q2[q][0]) / 2, mz = (Q2[k][1] + Q2[q][1]) / 2, l = Math.hypot(Q2[k][0] - Q2[q][0], Q2[k][1] - Q2[q][1]);
        for (const E2 of [L2, R2]) { face([[E2[k][0], f0, E2[k][1]], [E2[q][0], f0, E2[q][1]], [E2[q][0], y[q], E2[q][1]], [E2[k][0], y[k], E2[k][1]]], 10, id2, mx, mz, l); if (!plain && w > 1) { teeth([E2[k], E2[q]], 0, id2, false, h > 9 ? 2.6 : 2.2); } } face([[L2[k][0], y[k], L2[k][1]], [L2[q][0], y[q], L2[q][1]], [R2[q][0], y[q], R2[q][1]], [R2[k][0], y[k], R2[k][1]]], 10, id2, mx, mz, l); }
    };
    const roofs = b => { let h = 0; for (const o of list) { if (o !== b && !o.mark && Math.abs(o.x - b.x) < 45 && Math.abs(o.z - b.z) < 45 && (!o.year || o.year < 1956)) { h = Math.max(h, heightOf(Object.assign({ area: 90 }, o)) + (ground(o.x, o.z) - ground(b.x, b.z))); } } return Math.min(h, 24); };
    for (const b of list) {
      const i = b.i, seed = hash(i), m = mean.subarray(i * 4, i * 4 + 4), k = m[3] || 1, tone = m[3] ? [m[0] / k / 255, m[1] / k / 255, m[2] / k / 255] : [.72, .52, .4], warm = tone[0] - tone[2];
      let lo = 1e9, hi = -1e9; for (const p of b.rings) { for (let q = 0, e = p[0]; q < e.length; q += 2) { const w = (q + 2) % e.length; for (const g of [ground(e[q], e[q + 1]), ground((e[q] + e[w]) / 2, (e[q + 1] + e[w + 1]) / 2), ground((e[q] + b.x) / 2, (e[q + 1] + b.z) / 2)]) { lo = Math.min(lo, g); hi = Math.max(hi, g); } } } if (lo > 1e8) { lo = hi = 0; }
      b.h = heightOf(b, list.length > 3500); const church = b.mark === 'c' && b.area > 45, big = church && b.area > 190; if (b.how && b.how.low) { b.h = b.how.low; } else if (church && (!b.floors || b.guess || b.floors < 3)) { b.h = cl(3.6 + Math.sqrt(b.area) * .34, 5, 17); } if (b.mark === 'k') { b.h = Math.max(b.h, 11); } if (b.mark === 'b') { b.h = 9; } if (!b.floors && b.h < 60) { b.h *= .94 + seed * .12; }
      b.y = lo - .3; const drop0 = Math.min(40, hi - lo), drop = drop0 < 4.5 ? drop0 : 4.5 + (drop0 - 4.5) * .5, side2 = Math.sqrt(b.area), slab = b.homes > 5 && b.year > 1955, house = !slab && !b.mark && b.h < 24;
      // on a slope the floors are counted from the lower street and the part under the upper ground is a stone base; a small house is never a tower
      let H = b.h + drop + .3; if (house) { if (drop > 1.2 && b.h > 5) { H = Math.max(drop + 3.1, b.h + drop * .3) + .3; } H = Math.min(H, Math.max(drop + 3.3, side2 * 1.5 + 4.2)); } const foot = drop > 1.2 ? Math.min(drop, H - 2.8) + .3 : 0; b.h = H; const shed = b.use === '3_industrial' || (b.use === '2_agriculture' && b.area > 250);
      // the way the roof ridge runs: along the longest free wall, which in a row of houses is the street
      let ax = 1, az = 0, hw = 0, mid = 0, len = 0, fill = 0; const r0 = b.rings.length ? b.rings.reduce((p, q) => Math.abs(areaOf(q[0])) > Math.abs(areaOf(p[0])) ? q : p)[0] : null;
      if (r0) {
        let L = 0; const e = []; for (let q = 0; q < r0.length; q += 2) { const s = (q + 2) % r0.length, dx = r0[s] - r0[q], dz = r0[s + 1] - r0[q + 1], l = Math.hypot(dx, dz); e.push([dx / l, dz / l, l, (r0[s] + r0[q]) / 2, (r0[s + 1] + r0[q + 1]) / 2]); if (l > L) { L = l; ax = dx / l; az = dz / l; } }
        const sg = areaOf(r0) > 0 ? 1 : -1, span = (x, z) => { let a = 1e9, o = -1e9; for (let q = 0; q < r0.length; q += 2) { const v = -r0[q] * z + r0[q + 1] * x; a = Math.min(a, v); o = Math.max(o, v); } return [a, o]; };
        let along = 0, across = 0; for (const [dx, dz, l, mx, mz] of e) { const o = owner(mx + dz * sg * 1.6, mz - dx * sg * 1.6); if (o >= 0 && o !== i) { continue; } const f = Math.abs(dx * ax + dz * az); if (f > .8) { along += l; } else if (f < .6) { across += l; } }
        const [a0, a1] = span(ax, az), [b0, b1] = span(-az, ax); fill = Math.abs(areaOf(r0)) / Math.max(1, (a1 - a0) * (b1 - b0));
        if ((across > along * 1.15 && b1 - b0 < 15 && !church) || a1 - a0 > (b1 - b0) * 1.25) { [ax, az] = [-az, ax]; hw = (b1 - b0) / 2; mid = (b0 + b1) / 2; len = a1 - a0; } else { hw = (a1 - a0) / 2; mid = (a0 + a1) / 2; len = b1 - b0; }
      }
      const tile = m[3] < 3 ? !slab : warm > .075 && tone[0] > tone[1] * 1.06, fold = r0 && b.rings.length < 4 && b.rings.every(p => p.length === 1) && !slab && b.mark !== 'b' && b.mark !== 'k' && (church ? hw < 30 && fill > .3 : shed ? hw < 26 && fill > .7 : hw < 9.5 && fill > .56 && (tile || b.area < 60));
      const rise = fold ? (shed ? hw * .16 : church ? Math.min(7, hw * .5) : Math.min(3.1, hw * .4)) : 0, wk = church || b.mark === 'k' || b.mark === 'b' ? 4 : shed ? 5 : 0, rk = fold ? (shed && !tile ? 7 : 1) : b.mark === 'k' ? 10 : 2, par = fold ? 0 : slab ? 1 : .55;
      // the wall on the street: the longest one with room in front. It has the door, and from there the house is looked at
      let faceK = -1; if (r0) { let best = 0; const s = areaOf(r0) > 0 ? 1 : -1, cn = r0.length / 2; for (let q = 0; q < cn; q++) { const w = (q + 1) % cn, dx = r0[w * 2] - r0[q * 2], dz = r0[w * 2 + 1] - r0[q * 2 + 1], l = Math.hypot(dx, dz); if (l < 2) { continue; } const nx = dz / l * s, nz = -dx / l * s, mx = (r0[q * 2] + r0[w * 2]) / 2, mz = (r0[q * 2 + 1] + r0[w * 2 + 1]) / 2; let free = 0; for (let u = 1.2; u < 15; u += 1.4) { const o = owner(mx + nx * u, mz + nz * u); if (o >= 0 && o !== i) { break; } free = u; } const v = Math.min(l, 14) * (free > 2 ? 4 + free : free * .3); if (v > best) { best = v; faceK = q; b.face = [nx, nz, mx, mz, free, l]; } } }
      const vOf = (x, z) => -x * az + z * ax - mid, add = v => rise * (1 - Math.min(1, Math.abs(v) / Math.max(.1, hw)));
      for (const p of b.rings) {
        for (const r of p) {
          const s = areaOf(r) > 0 ? 1 : -1, o = r === p[0] ? s : -s, cn = r.length / 2;
          for (let q = 0; q < cn; q++) {
            const w = (q + 1) % cn, x0 = r[q * 2], z0 = r[q * 2 + 1], x1 = r[w * 2], z1 = r[w * 2 + 1], l = Math.hypot(x1 - x0, z1 - z0); if (l < .05) { continue; }
            const nx = (z1 - z0) / l * o, nz = -(x1 - x0) / l * o, side = owner((x0 + x1) / 2 + nx * 1.3, (z0 + z1) / 2 + nz * 1.3), kind = !wk && side >= 0 && side !== i ? 3 : !wk && r === r0 && q === faceK ? 9 : wk;
            if (!fold) { quad(x0, z0, x1, z1, 0, 0, H + par, H + par, nx, nz, kind, 0, l, l, i); continue; }
            const v0 = vOf(x0, z0), v1 = vOf(x1, z1); if (v0 * v1 < 0) { const f = v0 / (v0 - v1), xm = x0 + (x1 - x0) * f, zm = z0 + (z1 - z0) * f; quad(x0, z0, xm, zm, 0, 0, H + add(v0), H + rise, nx, nz, kind, 0, l * f, l, i); quad(xm, zm, x1, z1, 0, 0, H + rise, H + add(v1), nx, nz, kind, l * f, l, l, i); } else { quad(x0, z0, x1, z1, 0, 0, H + add(v0), H + add(v1), nx, nz, kind, 0, l, l, i); }
          }
        }
        const roof = (pts, holes, sgn) => {
          if (pts.length < 6) { return; } const A = V2(pts), O = holes.map(V2); let tri; try { tri = T.ShapeUtils.triangulateShape(A, O); } catch (e) { return; } const flat = [A, ...O].flat(), sl = Math.atan2(rise, Math.max(.1, hw)), ny = fold ? Math.cos(sl) : 1, k2 = fold ? Math.sin(sl) * sgn : 0;
          const at = flat.map(v => { const w = fold ? vOf(v.x, v.y) : 0; return put(v.x, H + (fold ? add(w) : 0), v.y, 0, -az * k2, ny, ax * k2, rk, fold ? v.x * ax + v.y * az : v.x, fold ? Math.abs(w) / Math.cos(sl) : v.y, i); }); for (const t of tri) { idx.push(at[t[0]], at[t[1]], at[t[2]]); }
        };
        if (fold) { for (const sgn of [1, -1]) { const r = p[0], o = []; for (let q = 0; q < r.length; q += 2) { const w = (q + 2) % r.length, v0 = vOf(r[q], r[q + 1]) * sgn, v1 = vOf(r[w], r[w + 1]) * sgn; if (v0 >= 0) { o.push(r[q], r[q + 1]); } if (v0 * v1 < 0) { const f = v0 / (v0 - v1); o.push(r[q] + (r[w] - r[q]) * f, r[q + 1] + (r[w + 1] - r[q + 1]) * f); } } roof(o, [], sgn); } } else { roof(p[0], p.slice(1), 1); }
      }
      if (b.done && r0) { b.peak = Math.max(H + 2, ...extra.filter(e => e.of === b).map(e => e.row[4] + drop)); const e = extra.filter(q => q.of === b).sort((p, q) => q.row[4] - p.row[4])[0]; b.tower = [e.x, e.z]; } else if (b.mark === 'k' && r0) {   // a castle: battlements on its edge and a keep on its highest corner
        const A = []; for (let q = 0; q < r0.length; q += 2) { A.push([r0[q], r0[q + 1]]); } const how = b.how || {}; teeth(A, H, i, true, b.area > 900 ? 2.6 : 2); b.peak = H + 2; const pull = (p, w) => { const dx = b.x - p[0], dz = b.z - p[1], l = Math.hypot(dx, dz) || 1; return [p[0] + dx / l * w * .75, p[1] + dz / l * w * .75]; };
        if (b.area > 140) { let hiP = A[0], hv = -1e9; for (const p of A) { const v = ground(p[0], p[1]) + hash(Math.round(p[0])) * .5; if (v > hv) { hv = v; hiP = p; } } const w = cl(side2 * .3, 5, 13), [x, z] = pull(hiP, w), h = drop + (how.keep || Math.max(b.h - drop + 6, (b.h - drop) * 1.6)); tower(x, z, w, h, { top: 'crenel', round: how.round ? 14 : 0 }, i, ax, az); b.peak = h + 2; b.tower = [x, z]; }
        if (how.corners) { const C = A.filter(p => Math.hypot(p[0] - b.x, p[1] - b.z) > b.rad * .62), kept = []; for (const p of C) { if (kept.length < 6 && kept.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > b.rad * .55)) { kept.push(p); const w = cl(side2 * .16, 4, 11), [x, z] = pull(p, w); tower(x, z, w, drop + how.corners, { top: full === '45168' ? 'spire' : 'crenel' }, i, ax, az); } } b.peak = Math.max(b.peak, drop + how.corners); }
      } else if (church && b.how && r0) {   // a famous one: its own towers
        const F2 = b.how, U0 = []; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let q = 0; q < r0.length; q += 2) { const u = (r0[q] - b.x) * ax + (r0[q + 1] - b.z) * az, v = -(r0[q] - b.x) * az + (r0[q + 1] - b.z) * ax; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const west = ax < 0 ? 1 : -1, w = F2.w || 7, at2 = (u, v) => [b.x + u * ax - v * az, b.z + u * az + v * ax], end = west > 0 ? u1 : u0, other = west > 0 ? u0 : u1, vm = (v0 + v1) / 2;
        const inP = (u, v) => { let p = at2(u, v); for (let k = 0; k < 9 && !inside(r0, p[0], p[1]); k++) { u *= .93; v = vm + (v - vm) * .86; p = at2(u, v); } return p; }, in0 = end - west * w * .6;
        if (F2.n === 1) { U0.push(inP(in0, v1 - w * .6)); } if (F2.n >= 2) { const sp = Math.min((v1 - v0) / 2 - w * .5, F2.n === 2 ? 15 : 99); U0.push(at2(in0, vm + sp), at2(in0, vm - sp)); if (F2.n > 3) { U0.push(at2(other + west * w * .6, vm + sp), at2(other + west * w * .6, vm - sp)); } }
        for (const [x, z] of U0) { tower(x, z, w, F2.h + drop, F2, i, ax, az); b.tower = b.tower || [x, z]; } b.peak = Math.max(H + 4, (F2.h || 0) + drop); if (F2.dome) { const [dh, dr] = F2.dome, [x, z] = at2(end + (other - end) * .6, vm), hr = H + rise * .4, g8 = gon(x, z, dr, 12, 0), y1 = drop + dh - dr * 1.2; prism(g8, g8, Math.min(hr, y1 - 1), y1, 4, i, x, z); dome(x, z, dr * .97, y1, dr * .95, F2.blue ? 14 : 11, i); b.peak = Math.max(b.peak, drop + dh); }
      } else if (big && r0) {   // one bell tower at an end of the church, at the foot of the nave when it can be told: the west
        const w = cl(Math.sqrt(b.area) * .11, 2, 3.7), top = Math.max((H - drop) * 1.4 + drop + 3 + w, roofs(b) + 5, b.guess ? 0 : ((b.floors || 0) + (b.top || 0)) * 3 - 3); let bx = b.x, bz = b.z, far = -1; for (let q = 0; q < r0.length; q += 2) { const u = (r0[q] - b.x) * ax + (r0[q + 1] - b.z) * az, v = Math.abs(vOf(r0[q], r0[q + 1])), f = Math.abs(u) + v * .5 + (u * ax < 0 ? len * .14 : 0); if (f > far) { far = f; const dx = b.x - r0[q], dz = b.z - r0[q + 1], l = Math.hypot(dx, dz) || 1; bx = r0[q] + dx / l * w * 1.5; bz = r0[q + 1] + dz / l * w * 1.5; } }
        const q = boxAt(bx, bz, ax, az, w, w, 0, top, 4, i), q2 = boxAt(bx, bz, ax, az, w * 1.14, w * 1.14, top - .1, top + .6, 6, i); lid(q2, top + .6, 6, i); boxAt(bx, bz, ax, az, w * .86, w * .86, top + .6, top + 4.6, 8, i); const q3 = boxAt(bx, bz, ax, az, w, w, top + 4.6, top + 5.1, 6, i); cone(q3, top + 5.1, top + 5.1 + w * 1.5, 1, i); b.peak = top + 6; b.tower = [bx, bz];
      } else if (slab && r0 && b.area > 90 && inside(r0, b.x, b.z)) { const q = boxAt(b.x, b.z, ax, az, 2.1, 1.7, H, H + 2.6, 6, i); lid(q, H + 2.6, 2, i); }
      const w = rgb((slab ? PAL.slab : style)[Math.floor(seed * 8)]); if (shed) { w[0] = w[0] * .5 + .42; w[1] = w[1] * .5 + .42; w[2] = w[2] * .5 + .43; } if (wk === 4) { const g = rgb(style === PAL.white ? '#efe3cb' : '#cdb189'); w[0] = g[0]; w[1] = g[1]; w[2] = g[2]; }
      set(i, 0, b.y, H, 0, seed); set(i, 1, b.x, b.z, 0, b.rad); const jit = .94 + .12 * hash(i * 5 + 2); set(i, 2, w[0] * jit, w[1] * jit, w[2] * (jit * .5 + .5), slab ? 1 : 0); set(i, 3, tone[0], tone[1], tone[2], foot);
      b.i0 = b.i0 || 0; ends[i] = idx.length; if (i % 40 === 0) { await breathe(); }
    }
    // ---------- walls, towers, mills, lighthouses, aqueducts and old bridges, from OpenStreetMap. They stand from the start
    const line = a => { const o = []; let la = 0, lo = 0; for (let k = 0; k < a.length; k += 2) { la += a[k]; lo += a[k + 1]; o.push([X(lo / 1e6), Z(la / 1e6)]); } return o; }, rock = rgb(prov === '27' || prov === '05' || prov === '32' || prov === '36' ? '#a59c8c' : style === PAL.white ? '#d8b98c' : '#c3a67c');
    for (const e of extra) {
      const i = e.i, [, , , , h, more, last] = e.row, pts = Array.isArray(last) ? last : null, r = 6; let base = 1e9, col = rock, rad = 8; const P = pts ? line(pts) : null; if (P) { for (const [x, z] of P) { base = Math.min(base, ground(cl(x, -S, S), cl(z, -S, S))); rad = Math.max(rad, Math.hypot(x - e.x, z - e.z)); } } else { for (const [a, b] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) { base = Math.min(base, ground(e.x + a, e.z + b)); } }
      base -= 1; const up2 = ground(e.x, e.z) - base; e.y = base; e.h = h || 10; e.top = up2 + (h || 10);
      if (e.kind === 'w') { rampart(P, h || 8, more || 2.2, base, i, (h || 8) < 4); e.top = (h || 8) + up2; }
      else if (e.kind === 'v' || e.kind === 'p') {   // a wall or a part of a building drawn as a surface
        const last2 = e.kind === 'v' ? more : e.row[8], Q2 = []; if (!Array.isArray(last2)) { continue; } const P2 = line(last2).slice(0, -1); if (P2.length < 3) { continue; } const v = e.kind === 'v', by = v ? 0 : e.of.y; if (v) { base = 1e9; for (let k = 0; k < P2.length; k++) { const a = P2[k], b = P2[(k + 1) % P2.length], m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 9)); for (let q = 0; q < m; q++) { Q2.push([a[0] + (b[0] - a[0]) * q / m, a[1] + (b[1] - a[1]) * q / m]); } } for (const [x, z] of Q2) { base = Math.min(base, ground(cl(x, -S, S), cl(z, -S, S)) - 1); } } else { Q2.push(...P2); base = by; }
        if (v && Q2.some(q => Math.hypot(...q) > R * .985)) { const keep = Q2.filter(q => Math.hypot(...q) < R * .98); if (keep.length < Q2.length * .5) { continue; } Q2.length = 0; Q2.push(...keep); }
        const lift = v ? 0 : Math.max(0, ground(e.of.x, e.of.z) - base), hh = v ? h || 8 : h + lift, min = v ? 0 : (e.row[5] || 0) + (e.row[5] ? lift : 0), roof = v ? '' : String(e.row[6] || ''), rh = v ? 0 : Math.min(h * .6, e.row[7] || (/pyr|cone|spire/.test(roof) ? 5 : /dome|onion/.test(roof) ? 4 : 0)), Y2 = Q2.map(([x, z]) => v ? ground(cl(x, -S, S), cl(z, -S, S)) - base + hh : hh - rh);
        let sa = 0; for (let k = 0; k < Q2.length; k++) { const a = Q2[k], b = Q2[(k + 1) % Q2.length]; sa += a[0] * b[1] - b[0] * a[1]; } const sg = sa > 0 ? 1 : -1; let cx = 0, cz = 0; for (const q of Q2) { cx += q[0] / Q2.length; cz += q[1] / Q2.length; }
        for (let k = 0; k < Q2.length; k++) { const q = (k + 1) % Q2.length, a = Q2[k], b = Q2[q], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .05) { continue; } quad(a[0], a[1], b[0], b[1], min, min, Y2[k], Y2[q], (b[1] - a[1]) / l * sg, -(b[0] - a[0]) / l * sg, 10, 0, l, l, i); if (v) { teeth([[a[0], a[1], Y2[k]], [b[0], b[1], Y2[q]]], 0, i, false, 2.6); } }
        if (rh && /pyr|cone|spire/.test(roof)) { prism(Q2, Q2.map(() => [cx, cz]), hh - rh, hh, 11, i, cx, cz); } else if (rh && /dome|onion/.test(roof)) { dome(cx, cz, Math.min(...Q2.map(q => Math.hypot(q[0] - cx, q[1] - cz))), hh - rh, rh / 1.42, 11, i); } else { let tri = []; try { tri = T.ShapeUtils.triangulateShape(Q2.map(q => new T.Vector2(q[0], q[1])), []); } catch (x) { /* no lid */ } const at4 = Q2.map((q, k) => put(q[0], Y2[k], q[1], 0, 0, 1, 0, 10, q[0], q[1], i)); for (const q of tri) { idx.push(at4[q[0]], at4[q[1]], at4[q[2]]); } }
        e.y = base; e.top = Math.max(...Y2); if (!v) { col = rgb(style === PAL.white ? '#e6cfa6' : '#cdb48c'); }
      }
      else if (e.kind === 't') { const w = cl((more || 0) || (h || 15) * .3, 3, 14), o = String(last || ''); tower(e.x, e.z, w, up2 + (h || 15), { top: 'crenel', round: o === 'r' ? 14 : o === 'o' ? 8 : 0 }, i, 1, 0); }
      else if (e.kind === 'l') { const w = Math.max(3.4, (h || 18) * .2); tower(e.x, e.z, w, up2 + (h || 18), { top: 'dome', round: 12 }, i, 1, 0); col = [.95, .93, .88]; }
      else if (e.kind === 'm') { col = [.97, .95, .9]; const a = gon(e.x, e.z, 3.3, 14, 0), b = gon(e.x, e.z, 2.9, 14, 0), y = up2 + 7.4; prism(a, b, 0, y, 6, i, e.x, e.z); prism(gon(e.x, e.z, 3.3, 14, 0), gon(e.x, e.z, .05, 14, 0), y, y + 3, 13, i, e.x, e.z); const t = -2.4, dx = Math.cos(t), dz = Math.sin(t), hx = e.x + dx * 3.7, hz = e.z + dz * 3.7, hy = y + .6; for (let k = 0; k < 4; k++) { const s = Math.PI / 4 + k * Math.PI / 2, c2 = Math.cos(s), n2 = Math.sin(s), at3 = (u, v) => [hx - dz * (c2 * u - n2 * v), hy + n2 * u + c2 * v, hz + dx * (c2 * u - n2 * v)]; face([at3(0, -.12), at3(7.4, -.12), at3(7.4, .12), at3(0, .12)], 13, i, e.x, e.z); face([at3(1.6, .12), at3(7.2, .12), at3(7.2, 1.5), at3(1.6, 1.5)], 6, i, e.x, e.z); } e.top = y + 7; }
      else if (P && P.length > 1) {   // arches: the top is level, the feet go down to the ground
        const flatTop = Math.max(...P.map(([x, z]) => ground(cl(x, -S, S), cl(z, -S, S)))) - base + (e.kind === 'r' ? 1.2 : h || 9), w = more || (e.kind === 'r' ? 5 : 2.6), H = flatTop, sp = e.kind === 'r' ? 13 : cl(H * .3, 6, 14); let u = 0; for (let k = 0; k + 1 < P.length; k++) { const a = P[k], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < .3 || Math.hypot(...a) > R * .98 || Math.hypot(...b) > R * .98) { u += l; continue; } const nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, q = w / 2; for (const s of [1, -1]) { quad(a[0] + nx * q * s, a[1] + nz * q * s, b[0] + nx * q * s, b[1] + nz * q * s, 0, 0, H, H, nx * s, nz * s, 15, u, u + l, sp, i); } face([[a[0] + nx * q, H, a[1] + nz * q], [b[0] + nx * q, H, b[1] + nz * q], [b[0] - nx * q, H, b[1] - nz * q], [a[0] - nx * q, H, a[1] - nz * q]], 10, i, a[0], a[1]); u += l; } e.top = H; set(i, 0, base, H, -50, .5);
      }
      if (e.kind !== 'r' && e.kind !== 'q') { set(i, 0, base, e.top, -50, .5); } if (e.kind === 'p' && e.of.year > 1900 && !e.of.yearDoubt) { e.late = e.of; } set(i, 1, e.x, e.z, .4, rad); set(i, 2, col[0], col[1], col[2], 0); set(i, 3, .6, .5, .4, 0); await breathe();
    }
    await rest(); tell(.88);

    // ---------- the nearest house of every metre of ground: when it comes, how far it is, its place in the row of years
    const F = 768, cell = 2 * S / F; let near2 = new Int32Array(F * F).fill(-1), dist = new Float32Array(F * F).fill(1e6);
    for (let j = 0; j < F; j++) { for (let i = 0; i < F; i++) { const o = own[Math.floor((j + .5) / F * FN) * FN + Math.floor((i + .5) / F * FN)]; if (o >= 0) { near2[j * F + i] = o; dist[j * F + i] = 0; } } }
    [dist, near2] = await spread(dist, near2, F);
    const field = new Uint16Array(F * F * 4), fieldTex = new T.DataTexture(field, F, F, T.RGBAFormat, T.HalfFloatType); fieldTex.minFilter = fieldTex.magFilter = T.LinearFilter;

    // ---------- renderer and the light of the hour
    const G = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: !!opt.keep }); G.outputColorSpace = T.LinearSRGBColorSpace; G.toneMapping = T.NoToneMapping; G.autoClear = false; T.ColorManagement.enabled = false;
    const scene = new T.Scene(), cast = new T.Scene(), cam = new T.PerspectiveCamera(36, 1, 1, R * 12), sunCam = new T.OrthographicCamera(-1, 1, 1, -1, 1, 10), max = G.capabilities.maxTextureSize; scene.matrixWorldAutoUpdate = true;
    const tex = (i, fall) => { const t = new T.Texture(i || Object.assign(document.createElement('canvas'), { width: 2, height: 2 })); if (i && i.turned) { t.flipY = false; } t.colorSpace = T.NoColorSpace; t.anisotropy = Math.min(8, G.capabilities.getMaxAnisotropy()); t.needsUpdate = true; return t; };
    const tabTex = new T.DataTexture(tab, TW, TH, T.RGBAFormat, T.FloatType); tabTex.needsUpdate = true;
    let shSize = opt.shadow || 2048; const target = s => { const t = new T.WebGLRenderTarget(s, s, { depthBuffer: true }); t.depthTexture = new T.DepthTexture(s, s, T.UnsignedIntType); t.depthTexture.compareFunction = T.LessEqualCompare; t.depthTexture.minFilter = t.depthTexture.magFilter = T.LinearFilter; return t; }; let shT = target(shSize);
    const U = {}; for (const [k, v] of Object.entries({ uSec: 0, uPaper: 1, uGrey: 0, uFull: 0, uS: S, uR: R, uNight: 0, uSettle: 0, uPick: -1, uRank: 0, uHaze: 0, uEnd: 99, uPx: 1, uPr: 1, uBias: .001, uShOn: 1 })) { U[k] = { value: v }; }
    Object.assign(U, { uSun: { value: new T.Vector3(0, 1, 0) }, uSunCol: { value: new T.Vector3() }, uSkyCol: { value: new T.Vector3() }, uGroundCol: { value: new T.Vector3() }, uFog: { value: new T.Vector3() }, uShM: { value: new T.Matrix4() }, uVeil: { value: new T.Vector4(0, 0, 1, 1) }, uWave: { value: new T.Vector4(6, 10, 16, 0) }, uSee: { value: new T.Vector4(0, 0, 0, 0) }, uSeeY: { value: 0 }, uBare: { value: 0 }, uEyeP: { value: new T.Vector3() }, uCore: { value: new T.Vector2() }, uB: { value: tabTex }, uSh: { value: shT.depthTexture }, tF: { value: fieldTex } });
    const blank = tex(first || small), Q = { tA: { value: blank }, tB: { value: blank }, tC: { value: blank }, tD: { value: small ? tex(small) : blank }, tI: { value: close0 ? tex(close0) : blank }, uIn: { value: close0 ? 1 : 0 }, uHasA: { value: first ? 1 : 0 }, uHasC: { value: 0 }, uHasD: { value: small ? 1 : 0 }, uGain: { value: 1 }, uLev: { value: new T.Vector2(.04, .92) }, uMark: { value: new T.Vector4(0, 0, 0, 0) }, uSlate: { value: SLATE.includes(prov) ? 1 : 0 } };
    const mat = (vertex, fragment, more, o) => new T.ShaderMaterial(Object.assign({ glslVersion: T.GLSL3, uniforms: Object.assign({}, U, Q, more || {}), vertexShader: HEAD + vertex, fragmentShader: 'out vec4 o;\n' + HEAD + fragment }, o || {}));
    // Which of the three worlds a place is in: ink on paper, the grey photo, the colour photo. New houses bring colour to their own ground
    const AGE = `uniform sampler2D tF; uniform float uHasC,uHasD;
      // the second of a house belongs to it alone: never the mean of two neighbours, so each corner answers first and the answers are mixed. a: colour, b: standing, c: outline, d: lamp
      vec4 one(ivec2 i,float y){ vec4 t=texelFetch(tF,i,0); float a=uSec-t.x; if(a>0.) a+=uSettle; return vec4(step(uWave.y,t.x)*smoothstep(0.,1.4,a-y*.045),smoothstep(-.1,.5,a),smoothstep(-.7,.1,uSec-t.x)*(1.-step(uWave.y,t.x)),smoothstep(t.z-.02,t.z+.03,uRank)); }
      vec4 four(vec2 p,float y){ vec2 q=(p/uS*.5+.5)*float(textureSize(tF,0).x)-.5,g=fract(q); ivec2 i=clamp(ivec2(floor(q)),ivec2(0),textureSize(tF,0)-2); return mix(mix(one(i,y),one(i+ivec2(1,0),y),g.x),mix(one(i+ivec2(0,1),y),one(i+ivec2(1,1),y),g.x),g.y); }
      vec3 ages(vec2 p,out vec4 f){ float y=texture(tF,vec2(p.x/uS*.5+.5,p.y/uS*.5+.5)).y; vec4 w=four(p,y); f=vec4(w.w,y,w.y,w.z); float grey=turn(uWave.y,p,.9)*uHasC, full=turn(uWave.z,p,2.2)*uHasD; return vec3(turn(uWave.x,p,1.1),grey,full); }`;

    // ---------- the ground: a round net, fine in the middle
    { }
    const NR = 104, NA = 224, gp = [0, ground(0, 0), 0], gn = [0, 1, 0], gi = [], slope = (x, z) => { const e = S / 90, dx = (ground(x + e, z) - ground(x - e, z)) / (2 * e), dz = (ground(x, z + e) - ground(x, z - e)) / (2 * e), l = Math.hypot(dx, 1, dz); return [-dx / l, 1 / l, -dz / l]; };
    for (let j = 1; j <= NR; j++) { const r = R * Math.pow(j / NR, 1.12); for (let i = 0; i < NA; i++) { const a = i / NA * Math.PI * 2, x = Math.cos(a) * r, z = Math.sin(a) * r; gp.push(x, ground(x, z), z); gn.push(...slope(x, z)); } }
    for (let i = 0; i < NA; i++) { gi.push(0, 1 + (i + 1) % NA, 1 + i); } for (let j = 1; j < NR; j++) { for (let i = 0; i < NA; i++) { const a = 1 + (j - 1) * NA + i, b = 1 + (j - 1) * NA + (i + 1) % NA; gi.push(a, b, a + NA, b, b + NA, a + NA); } }
    const gg = new T.BufferGeometry(); gg.setAttribute('position', new T.Float32BufferAttribute(gp, 3)); gg.setAttribute('normal', new T.Float32BufferAttribute(gn, 3)); gg.setIndex(gi);
    const ground3 = new T.Mesh(gg, mat(`out vec3 vP,vN; out vec4 vS; out float vD; void main(){ vP=position; vN=normal; vS=uShM*vec4(position,1.); vec4 m=modelViewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`, `
      in vec3 vP,vN; uniform sampler2D tA,tB,tC,tD,tI; uniform float uIn,uGain,uHasA; uniform vec2 uLev; uniform vec4 uMark;` + LIGHT + AGE + `
      vec3 soft(sampler2D t,vec2 q){ vec2 s=vec2(textureSize(t,0)); q=q*s-.5; vec2 f=fract(q); q-=f; vec2 f2=f*f,f3=f2*f, w0=(1.-3.*f+3.*f2-f3)/6., w1=(4.-6.*f2+3.*f3)/6., w3=f3/6., w2=1.-w0-w1-w3, g0=w0+w1,g1=w2+w3, a=(q-.5+w1/g0+0.)/s+vec2(0.),b=(q+1.5+w3/g1)/s; a+=vec2(0.)/s;
        return (texture(t,vec2(a.x,a.y)).rgb*g0.x+texture(t,vec2(b.x,a.y)).rgb*g1.x)*g0.y+(texture(t,vec2(a.x,b.y)).rgb*g0.x+texture(t,vec2(b.x,b.y)).rgb*g1.x)*g1.y; }
      vec3 pen(sampler2D t,vec2 q,float mag){ vec3 c=soft(t,q), w=texture(t,q,3.2).rgb; c=clamp(c+(c-w)*min(.8,mag*.4),0.,1.); return mix(c,w,smoothstep(5.,16.,mag)*.55); }   // old maps are small pictures: their ink is drawn again, sharp
      void main(){ vec2 p=vP.xz, q=vec2(p.x/uS*.5+.5,.5-p.y/uS*.5); vec4 f; vec3 k=ages(p,f); vec2 gx=dFdx(q),gy=dFdy(q); float span=1./(max(1e-7,min(length(gx),length(gy)))*uPr), mag=span/float(textureSize(tA,0).x), magB=span/float(textureSize(tB,0).x);
        float grain=noise(p*1.7)*.5+noise(p*5.3)*.3+noise(vec2(p.x*.6,p.y*9.))*.2; float close=smoothstep(.1,.5,uPx);
        vec3 paper=vec3(.955,.9,.785)*(1.-.07*close*(grain-.5)-.05*noise(p/uR*6.)); vec3 c=vec3(0.);
        if(k.y<1.&&k.z<1.){ vec2 q0=q; q+=(vec2(noise(p*.9),noise(p*.9+31.))-.5)*.9/uS*.5; vec3 a=k.x<1.?pen(tA,q,mag):vec3(1.), b=k.x>0.?pen(tB,q,magB):vec3(1.); { float red=smoothstep(.1,.26,a.r-a.g)*smoothstep(.2,.02,a.g-a.b)*smoothstep(.45,.7,a.r); a=mix(a,vec3(1.,.955,.89),red*.8*smoothstep(.4,1.,mag)); } { float red=smoothstep(.1,.26,b.r-b.g)*smoothstep(.2,.02,b.g-b.b)*smoothstep(.45,.7,b.r); b=mix(b,vec3(1.,.955,.89),red*.86*smoothstep(.3,.8,magB)); } a=mix(a,smoothstep(.12,.86,a),.7); b=smoothstep(-.12,.95,b); a=mix(vec3(.27,.17,.12),vec3(1.),a); b=mix(vec3(.24,.16,.12),vec3(1.),b); float ga=max(smoothstep(1.3,2.3,mag),1.-uHasA), gb=max(smoothstep(.66,1.1,magB),1.-uHasA); a=mix(a,vec3(1.),ga); b=mix(b,vec3(1.),gb); c=mix(a,b,k.x);
          float near=mix(ga,gb,k.x); if(near>0.){ float h=vP.y/6., d=abs(fract(h+.5)-.5)/max(1e-4,fwidth(h)); float lines=(1.-smoothstep(.5,1.4,d))*(1.-smoothstep(.12,.35,fwidth(h))); c=mix(c,vec3(.66,.47,.33),lines*near*.42); c*=1.-near*.035*noise(p*.35); } c*=paper;
          float lw=clamp(1.1/uPx,.22,.9), line=(1.-smoothstep(lw*.35,lw,abs(f.y-lw)))*f.w; c=mix(c,vec3(.33,.2,.13),line*.62*smoothstep(.05,.3,uPx)); q=q0; }
        if(k.y>0.&&k.z<1.){ vec3 g=texture(tC,q).rgb; float l=dot(g,vec3(.34)); l=clamp(mix(l,(l-uLev.x)/(uLev.y-uLev.x),.6),0.,1.); l=mix(l,smoothstep(0.,1.,l),.2); vec3 s=mix(vec3(.31,.26,.21),vec3(1.,.955,.86),l)*(1.-.09*close*(grain-.5)); c=mix(c,s,k.y); }
        if(k.z>0.){ vec3 d=texture(tD,q).rgb; if(uIn>0.){ vec2 i=(q-.5)/${inner.toFixed(3)}*1.+.5; vec2 e=smoothstep(vec2(0.),vec2(.04),i)*smoothstep(vec2(0.),vec2(.04),1.-i); d=mix(d,texture(tI,i).rgb,e.x*e.y*uIn); } d=pow(d,vec3(uGain)); float l=dot(d,vec3(.3,.55,.15)); d=mix(vec3(l),d,1.16)*vec3(1.03,1.,.96); d+=vec3(.105,.095,.07)*(1.-smoothstep(0.,.26,l)); d*=1.-.1*close*(grain-.5); c=mix(c,d,k.z); }
        c*=1.-.3*f.z*exp(-f.y*.55);
        float rr=length(p)/uR; c=mix(c,c*vec3(.8,.72,.62),smoothstep(.985,1.,rr)*.7);
        vec3 n=normalize(vec3(vN.x*1.7,vN.y,vN.z*1.7)); float nl=max(0.,dot(n,uSun)); vec3 r=lit(c,n,shade(nl));
        float on=f.x; float wide=smoothstep(1.,.45,uPx); r+=vec3(1.,.52,.17)*uNight*on*(mix(.5,1.5,wide)*exp(-f.y*mix(.42,.16,wide))+.3*wide*exp(-f.y*.05))*(.35+c);
        if(uMark.w>0.){ float d=length(p-uMark.xy); float w=max(1.2,.9/uPx); r=mix(r,vec3(1.,.55,.02),(1.-smoothstep(w*.4,w*.8,abs(d-uMark.z)))*uMark.w); }
        o=vec4(finish(r),1.); }`)); ground3.frustumCulled = false; scene.add(ground3);

    // ---------- the cut edge of the ground, the wooden stand and the table
    let low = 0; for (let i = 0; i < NA; i++) { low = Math.min(low, gp[(1 + (NR - 1) * NA + i) * 3 + 1]); } low -= R * .055;
    const EN = 224, ep = [], ei = []; for (let i = 0; i <= EN; i++) { const a = i / EN * Math.PI * 2, x = Math.cos(a) * R, z = Math.sin(a) * R; ep.push(x, ground(x, z), z, x, low, z); if (i < EN) { const k = i * 2; ei.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); } }
    const eg = new T.BufferGeometry(); eg.setAttribute('position', new T.Float32BufferAttribute(ep, 3)); eg.setIndex(ei);
    scene.add(new T.Mesh(eg, mat(`out vec3 vP; out vec4 vS; out float vD; void main(){ vP=position; vS=vec4(9.); vec4 m=modelViewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`, `in vec3 vP;` + LIGHT + `
      void main(){ vec3 n=normalize(vec3(vP.x,0.,vP.z)); float a=atan(vP.z,vP.x)*uR, y=vP.y/uR*90.+noise(vec2(a/uR*14.,vP.y/uR*30.))*1.6; float band=noise(vec2(a/uR*3.,floor(y)))*.5+h1(floor(y))*.5; vec3 c=mix(vec3(.5,.34,.22),vec3(.68,.51,.34),band); c*=.92+.14*noise(vec2(a/uR*260.,vP.y/uR*260.)); o=vec4(finish(lit(c,n,1.)),1.); }`, null, { side: T.DoubleSide })));
    const prof = [[1.0, 0], [1.004, .006], [1.03, .008], [1.045, .002], [1.05, -.007], [1.05, -.068], [1.043, -.079], [1.0, -.081]].map(([r, y]) => [r * R, low + y * R]), wp = [], wn = [], wt = [], wi = [], WA = 192;
    prof.forEach(([r, y], j) => { const a = prof[Math.max(0, j - 1)], b = prof[Math.min(prof.length - 1, j + 1)], dr = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dr, dy); for (let i = 0; i <= WA; i++) { const t = i / WA * Math.PI * 2; wp.push(Math.cos(t) * r, y, Math.sin(t) * r); wn.push(Math.cos(t) * -dy / l, dr / l, Math.sin(t) * -dy / l); wt.push(i / WA, (y - low) / R); if (j < prof.length - 1 && i < WA) { const k = j * (WA + 1) + i; wi.push(k, k + 1, k + WA + 1, k + 1, k + WA + 2, k + WA + 1); } } });
    const wg = new T.BufferGeometry(); wg.setAttribute('position', new T.Float32BufferAttribute(wp, 3)); wg.setAttribute('normal', new T.Float32BufferAttribute(wn, 3)); wg.setAttribute('uv', new T.Float32BufferAttribute(wt, 2)); wg.setIndex(wi);
    const plate = document.createElement('canvas'); plate.width = 2048; plate.height = 80; const plateTex = tex(plate), PLATE = { tN: { value: plateTex }, uFace: { value: .1 }, uWide: { value: .2 } };
    function engrave(name) {   // the name of the town, cut in the wood
      const g = plate.getContext('2d'); g.clearRect(0, 0, 2048, 80); g.fillStyle = '#000'; g.fillRect(0, 0, 2048, 80); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 70px Georgia,"Times New Roman",serif'; try { g.letterSpacing = '10px'; } catch (e) { /* older phones: closer letters */ } g.fillText(String(name || '').toUpperCase(), 1024, 44, 2000); plateTex.needsUpdate = true;
    }
    engrave(opt.name);
    scene.add(new T.Mesh(wg, mat(`out vec3 vP,vN; out vec2 vUv; out vec4 vS; out float vD; void main(){ vP=position; vN=normal; vUv=uv; vS=vec4(9.); vec4 m=modelViewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`, `in vec3 vP,vN; in vec2 vUv; uniform sampler2D tN; uniform float uFace;` + LIGHT + `
      void main(){ vec3 n=normalize(vN); float a=vUv.x*6.28318, r=length(vP.xz)/uR; float g=noise(vec2(a*5.+vUv.y*20.,(vUv.y+r)*420.))*.6+noise(vec2(a*22.,(vUv.y+r)*1300.))*.4; vec3 c=mix(vec3(.43,.25,.13),vec3(.62,.4,.22),g);
        float da=mod(a-uFace+3.14159,6.28318)-3.14159; vec2 t=vec2(.5-da/1.5,(vUv.y+.0665)/.0575); if(t.x>0.&&t.x<1.&&t.y>0.&&t.y<1.&&r>1.045){ float e=texture(tN,t).r, up=texture(tN,t+vec2(0.,.03)).r; c=mix(c,vec3(.98,.86,.6),e*.85); c*=1.-.45*clamp(up-e,0.,1.); }
        vec3 l=lit(c,n,1.); vec3 v=normalize(cameraPosition-vP),h=normalize(v+uSun); l+=uSunCol*pow(max(0.,dot(n,h)),40.)*.12; o=vec4(finish(l),1.); }`, PLATE, { side: T.DoubleSide })));
    const tg = new T.CircleGeometry(R * 9, 96); tg.rotateX(-Math.PI / 2); tg.translate(0, low - R * .081, 0);
    scene.add(new T.Mesh(tg, mat(`out vec3 vP; out vec4 vS; out float vD; void main(){ vP=position; vS=vec4(9.); vec4 m=modelViewMatrix*vec4(position,1.); vD=-m.z; gl_Position=projectionMatrix*m; }`, `in vec3 vP; void main(){ float r=length(vP.xz)/uR; vec2 s=normalize(uSun.xz+1e-4); float d=length(vP.xz/uR+s*.1); float sh=exp(-pow(max(0.,d-1.02)*5.,1.15))*.5+exp(-max(0.,r-1.04)*26.)*.28;
        vec3 c=uFog*(1.-.02*(1.-smoothstep(1.,3.,r))); c=mix(c,uFog*vec3(.5,.4,.36),clamp(sh,0.,.75)*(1.-smoothstep(1.6,3.,r))); o=vec4(c+(h2(gl_FragCoord.xy*.37+.5)-.5)*.012,1.); }`)));

    // ---------- the houses
    const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(pos.slice(0, n * 4), 4, true)); bg.setAttribute('normal', new T.BufferAttribute(nor.slice(0, n * 4), 4, true)); bg.setAttribute('aW', new T.BufferAttribute(wuv.slice(0, n * 2), 2, true)); bg.setAttribute('aId', new T.BufferAttribute(ids.slice(0, n * 2), 2, true)); bg.setIndex(new T.BufferAttribute(new Uint32Array(idx), 1)); pos = nor = wuv = ids = null; const tris = idx.length / 3; idx.length = 0;
    const RISE = HOUSE + `
      // a house that stands between the eye and the chosen one goes down until the chosen one is seen from its foot
      float lower(vec4 b,vec4 a,int id){ if(uSee.w<=0.||abs(float(id)-uPick)<.5) return 1.; vec2 d=uEyeP.xz-uSee.xy; float L=length(d); d/=max(1.,L); vec2 r=b.xy-uSee.xy; float t=dot(r,d), q=abs(dot(r,vec2(-d.y,d.x))); float near=smoothstep(-b.w*.2,b.w*.35+1.,t-uSee.z*.35)*(1.-smoothstep(uSee.z+b.w*.75,uSee.z*1.15+b.w+3.,q))*(1.-smoothstep(L*.75,L*.95,t)); if(near<=0.) return 1.;
        float room=uSeeY+max(0.,t-uSee.z*.6-b.w*.5)*(uEyeP.y-uSeeY)/max(1.,L)-a.x; return mix(1.,clamp(room/max(1.,a.y),min(1.,1.4/max(1.4,a.y)),1.),near*uSee.w); }
      `+`in vec4 position4; in vec4 normal4; in vec2 aW; in vec2 aId;   // all whole numbers come as fractions: graphics cards on Windows read those without converting them first
      int who(){ return int(aId.x*65535.+.5); }
      vec3 rise(out vec4 a,out vec4 b,out float age,out float up){ int id=who(); a=texelFetch(uB,at(id,0),0); b=texelFetch(uB,at(id,1),0); age=uSec-a.z; if(age>0.) age+=uSettle; up=position4.y*${(32767 / HY).toFixed(4)}; float s=spring(age*(1.25-min(.7,a.y*.018))); s*=lower(b,a,id)*(1.-uBare); vec2 c=b.xy, p=position4.xz*${(32767 / HX).toFixed(4)};
        p=c+(p-c)*mix(.84,1.,smoothstep(0.,.5,age)); return vec3(p.x,a.x+up*s-(age<=0.?40.:0.),p.y); }`;
    bg.setAttribute('position4', bg.attributes.position); bg.setAttribute('normal4', bg.attributes.normal);
    const houses = new T.Mesh(bg, mat(RISE + `out vec3 vP,vN; out vec4 vS,vA,vC,vR; out float vD,vAge,vL,vUp; out vec2 vW; flat out float vK,vId; void main(){ vec4 a,b; float age,up; vec3 p=rise(a,b,age,up); int id=who(); vC=texelFetch(uB,at(id,2),0); vR=texelFetch(uB,at(id,3),0); vA=vec4(a.y,a.w,a.z,b.z); vP=p; vN=normal4.xyz; vK=floor(normal4.w*127.+.5); vId=float(id); vAge=age; vUp=up; vL=position4.w*327.67; vW=aW*655.34; vS=uShM*vec4(p,1.); vec4 m=modelViewMatrix*vec4(p,1.); vD=-m.z; gl_Position=age<=0.?vec4(2.,2.,2.,1.):projectionMatrix*m; }`, `
      in vec3 vP,vN; in vec4 vA,vC,vR; in float vAge,vL,vUp; in vec2 vW; flat in float vK,vId; uniform sampler2D tD,tC,tI; uniform float uIn,uGain,uSlate;` + LIGHT + AGE + `
      void main(){ vec3 n=normalize(vN); if(vK!=1.&&vK!=2.&&vK!=7.&&dot(n,uEyeP-vP)<0.) n=-n; float seed=vA.y, H=vA.x; vec4 f; vec3 k=ages(vP.xz,f); float full=max(k.z,step(uWave.y,vA.z)), photo=max(k.y,full); vec3 c; float glow=0., glass=0., pat=1.;
        vec2 q=vec2(vP.x/uS*.5+.5,.5-vP.z/uS*.5); bool roof=vK==1.||vK==2.||vK==7.;
        if(roof){ vec3 d=texture(tD,q).rgb; if(uIn>0.){ vec2 i=(q-.5)/${inner.toFixed(3)}+.5; vec2 e=smoothstep(vec2(0.),vec2(.04),i)*smoothstep(vec2(0.),vec2(.04),1.-i); d=mix(d,texture(tI,i).rgb,e.x*e.y*uIn); }
          float l=dot(d,vec3(.3,.55,.15)),m=dot(vR.rgb,vec3(.3,.55,.15)); vec3 own=vR.rgb*mix(1.,clamp(l/max(.08,m),.72,1.3),uHasD); c=pow(mix(own,d,.35*uHasD),vec3(uGain))*1.02; l=mix(m,l,uHasD);
          if(vK==1.){ c=mix(c,vec3(.7,.42,.28)*(.8+.4*seed)*clamp(l/max(.08,m),.8,1.2),.42); float fw=fwidth(vW.x)/.42; float r=abs(fract(vW.x/.42)-.5)*2.; pat=mix(1.,.72+.42*sqrt(1.-r*r*.9),1.-smoothstep(.3,.9,fw)); c*=pat; float fv=fwidth(vW.y)/.5; c*=1.-.13*step(.86,fract(vW.y/.5+h1(floor(vW.x/.42))*.6))*(1.-smoothstep(.3,.8,fv)); c*=1.+.16*(1.-smoothstep(.12,.3,vW.y))*(1.-smoothstep(.05,.2,fwidth(vW.y))); }
          else if(vK==7.){ float fw=fwidth(vW.x); c*=1.-.12*step(.5,fract(vW.x))*(1.-smoothstep(.3,.9,fw)); }
          else { c=mix(c,vec3(.8,.74,.67),.22); } }
        else { c=vC.rgb; float u=vW.x, y=vUp; c*=.97+.06*noise(vec2(u*1.3+vId,y*.9)); float base=smoothstep(0.,.9,y); c*=mix(.8,1.,base);
          float foot=vR.a, old=1.-vC.a; if(y<foot&&vK!=4.&&vK<10.){ vec2 s=vec2(u/.9+floor(y/.5)*.37,y/.5); vec2 fw=fwidth(s); float far=1.-smoothstep(.2,.7,max(fw.x,fw.y)); vec2 g=fract(s); c=mix(c*.8,vec3(.62,.56,.47)*(.9+.2*h2(floor(s)+vId)),.75); c*=1.-.2*far*max(step(g.x,.07),step(g.y,.12)); }
          else if(vK==0.||vK==5.||vK==9.){ y-=foot; float HH=H-foot, nf=max(1.,floor((HH+.4)/3.)), fh=HH/nf, room=vK==5.?6.:mix(2.7,mix(3.,4.4,h1(vId*.37+1.7)),old), nc=floor(vL/room+.15); if(nc<1.&&vL>1.9&&vK!=5.) nc=1.; if(nc>=1.&&y<HH-.15&&!(vK==5.&&y<HH*.55)){ float gx=u/vL*nc, gy=y/fh; vec2 cell=floor(vec2(gx,gy)), g=fract(vec2(gx,gy)); vec2 fw=fwidth(vec2(gx,gy)); float far=1.-smoothstep(.16,.5,max(fw.x,fw.y)); float hh=h1(cell.x*7.1+cell.y*13.7+vId*1.31+floor(n.x*3.));
              float door=step(8.5,vK)*step(cell.y,.5)*step(abs(cell.x-floor(nc*mix(.15,.85,seed))),.5); float none=old*(1.-door)*step(h1(cell.x*3.7+cell.y*5.3+vId*.77),(vK==9.?.1:.34)+(cell.y<.5?.12:0.)+(vL<3.4?.2:0.));
              float w=vL/nc, half1=mix(.42,mix(.36,.52,h1(vId*.91)),old), a=.5-min(.42,half1/w), b=1.-a; float hi=mix(.78,mix(.66,.82,h1(vId*1.7)),old), y0=mix(.26,.0,door), y1=mix(hi,.76,door); if(cell.y>.5&&cell.y>nf-1.5&&nf>2.5&&old>.5){ y0=.34; y1=.68; } if(vK==5.){ y0=.35; y1=.7; a=.12; b=.88; } if(door<.5&&cell.y>.5&&hh>mix(.72,.8,old)&&vK!=5.) y0=.06;
              vec2 e=fw*.75; float win=smoothstep(a-e.x,a+e.x,g.x)*smoothstep(b+e.x,b-e.x,g.x)*smoothstep(y0-e.y,y0+e.y,g.y)*smoothstep(y1+e.y,y1-e.y,g.y)*(1.-none); float t=.11/w; float trim=smoothstep(a-t-e.x,a-t+e.x,g.x)*smoothstep(b+t+e.x,b+t-e.x,g.x)*smoothstep(y0-.05-e.y,y0-.05+e.y,g.y)*smoothstep(y1+.05+e.y,y1+.05-e.y,g.y)*(1.-none);
              vec3 wood=seed<.35?vec3(.4,.26,.16):seed<.6?vec3(.3,.36,.3):seed<.8?vec3(.36,.3,.25):vec3(.25,.31,.38); vec3 dark=mix(vec3(.2,.2,.2),wood,max(door,step(.45,h1(hh*31.)))); c=mix(c,c*vec3(1.12,1.11,1.08),trim*far*.8); c=mix(c,dark,win*far*.86); c=mix(c,c*.86,(1.-far)*.7); glass=win*far*step(.42,hh); glow=mix(.3,win*step(.42,hh)*1.5,far);
              if(cell.y>.5&&y0<.1){ float rail=step(.0,g.y)*step(g.y,.32)*step(a-t*2.,g.x)*step(g.x,b+t*2.)*(1.-none); c=mix(c,vec3(.2,.17,.15),rail*far*.45); } } else { glow=.12; } y+=foot; c*=1.-.25*smoothstep(H-.75,H-.1,y)*step(y,H+.05); }
          else if(vK==3.){ c=mix(c,vec3(.78,.7,.58),.35)*.95; }
          else if(vK==4.){ vec2 s=vec2(u/1.1+floor(y/.55)*.5,y/.55); vec2 fw=fwidth(s); float far=1.-smoothstep(.2,.7,max(fw.x,fw.y)); vec2 g=fract(s); c*=.93+.12*h2(floor(s)+vId); c*=1.-.16*far*max(step(g.x,.05),step(g.y,.09)); if(y>H*.45&&y<H*.75&&vL>9.){ float gx=fract(u/6.),e=fwidth(u/6.); float w=smoothstep(.42-e,.42+e,gx)*smoothstep(.58+e,.58-e,gx); c=mix(c,vec3(.2,.17,.16),w*.8); glow=w; } }
          else if(vK==10.||vK==15.){ if(vK==15.){ float g=(fract(u/vL)-.5)*vL, half2=vL*.36, arch=H-2.-half2*.9; if(abs(g)<half2&&(y<arch||length(vec2(g,(y-arch)/.9))<half2)) discard; } vec2 s=vec2(u/1.3+floor(y/.62)*.5,y/.62); vec2 fw=fwidth(s); float far=1.-smoothstep(.2,.7,max(fw.x,fw.y)); vec2 g=fract(s); c*=.9+.17*h2(floor(s)+vId)*far+.085*(1.-far); c*=1.-.18*far*max(step(g.x,.06),step(g.y,.1)); }
          else if(vK==11.){ c=vec3(.42,.45,.5); } else if(vK==12.){ c=vec3(.72,.44,.3); } else if(vK==13.){ c=vec3(.33,.24,.18); } else if(vK==14.){ c=vec3(.16,.33,.62); }
          else if(vK==8.){ float s=abs(u/max(.1,vL)-.5); float arch=step(s,.24)*step(length(vec2(s,max(0.,(vUp-vW.y)*0.+0.))),.3); c=mix(c,vec3(.13,.1,.09),arch*.92); glow=arch*.8; } }
        float g=dot(c,vec3(.33,.5,.17)); vec3 sep=mix(vec3(.16,.12,.09),vec3(1.,.95,.85),smoothstep(-.05,.95,g)); c=mix(sep,c,full);
        if(photo<1.){ float warm=vR.r-vR.b; vec3 cover=vK==1.?mix(vec3(.87,.62,.45),vec3(.60,.62,.65),uSlate*step(warm,.045)):vec3(.86,.78,.66); vec3 tint=vR.rgb/max(.12,dot(vR.rgb,vec3(.33))); vec3 card=roof?mix(cover,vec3(.70,.60,.50)*mix(vec3(1.),tint,.55),.55)*(.86+.12*g+.16*seed):mix(mix(vec3(.45,.31,.21),vec3(.985,.945,.85),smoothstep(.22,.62,g)),c*vec3(1.05,1.,.93),.5); if(roof) card*=pat*(.92+.16*seed); float edge=0.; if(!roof&&vL>0.){ float e=fwidth(vW.x)*1.1; edge=(1.-smoothstep(e*.6,e*1.5,min(vW.x,vL-vW.x)))*(1.-smoothstep(.12,.5,e)); } card=mix(card,vec3(.35,.22,.14),edge*.6); c=mix(card,c,photo); }
        float nl=max(0.,dot(n,uSun)); vec3 r=lit(c,n,nl>0.?shade(nl):0.);
        float t=max(0.,vAge); float fresh=exp(-t*1.15)*step(vA.w,.9999)*(vA.z<5.?.3:1.); r+=(c*c+.12)*vec3(1.,.62,.2)*fresh*1.05;
        float on=smoothstep(vA.w-.012,vA.w+.012,uRank); r+=vec3(1.,.6,.22)*glow*uNight*on*mix(1.35,4.*min(1.,9./H),smoothstep(1.,.45,uPx)); r+=vec3(1.,.5,.18)*c*uNight*on*exp(-vUp*.35)*.35;
        if(abs(vId-uPick)<.5) r=mix(r,r*vec3(1.12,1.06,.92)+vec3(.05,.035,.0),.7);   // the chosen house keeps its walls, door and windows; a line of gold goes round it
        o=vec4(finish(r),1.); }`, null, { side: T.DoubleSide })); houses.frustumCulled = false; scene.add(houses);
    const flatMat = (v, o) => new T.ShaderMaterial(Object.assign({ glslVersion: T.GLSL3, uniforms: U, vertexShader: HEAD + v, fragmentShader: 'out vec4 o; void main(){ o=vec4(1.); }', side: T.DoubleSide, colorWrite: false }, o || {}));
    const hs = new T.Mesh(bg, flatMat(RISE + 'void main(){ vec4 a,b; float age,up; vec3 p=rise(a,b,age,up); gl_Position=age<=0.?vec4(2.,2.,2.,1.):uShM*vec4(p,1.); }')); hs.frustumCulled = false; cast.add(hs);

    // ---------- trees where today's photo is dark green and no house stands
    const trees = []; if (shot) {
      const step = Math.max(3, Math.round(4.6 / (2 * S / FN))), want = R > 700 ? 5200 : 4200;
      for (let j = step; j < FN - step; j += step) { leaves(shot, trees, j, step, FN, F, S, R, dist, near2, cell); await breathe(); }
      if (trees.length > want) { trees.sort((a, b) => a[8] - b[8]); trees.length = want; }
    }
    let treeSec = null; if (trees.length) {
      const ico = new T.IcosahedronGeometry(1, 1), tg2 = new T.InstancedBufferGeometry(); const p = ico.attributes.position.array.slice(); for (let i = 0; i < p.length; i += 3) { const k = .86 + .3 * hash(Math.round(p[i] * 50) * 3 + Math.round(p[i + 1] * 50) * 7 + Math.round(p[i + 2] * 50) * 13); p[i] *= k; p[i + 1] *= k; p[i + 2] *= k; } tg2.setAttribute('position', new T.BufferAttribute(p, 3)); tg2.instanceCount = trees.length;
      const a = new Float32Array(trees.length * 4), b = new Float32Array(trees.length * 4); treeSec = new Float32Array(trees.length); trees.forEach((t, i) => { a.set([t[0], ground(t[0], t[1]), t[1], t[2]], i * 4); b.set([t[3], t[4], t[5], t[6]], i * 4); }); tg2.setAttribute('aT', new T.InstancedBufferAttribute(a, 4)); tg2.setAttribute('aC', new T.InstancedBufferAttribute(b, 4));
      const TV = `in vec4 aT,aC; uniform sampler2D tF; float grown(){ vec2 p=aT.xz; return smoothstep(0.,1.,(uSec-uWave.z-length(p-uCore)/uR*1.5-.5-aC.w*1.2)/1.2); } vec3 tree(float k){ float s=aT.w*k; return aT.xyz+vec3(position.x*s,(position.y*1.15+.95)*s,position.z*s); }`;
      const tm = new T.Mesh(tg2, mat(TV + `out vec3 vN,vP; out vec4 vC,vS; out float vD,vY; void main(){ float k=grown(); vec3 p=tree(k); vN=position; vY=position.y; vC=aC; vP=p; vS=uShM*vec4(p,1.); vec4 m=modelViewMatrix*vec4(p,1.); vD=-m.z; gl_Position=k<=0.?vec4(2.,2.,2.,1.):projectionMatrix*m; }`, `in vec3 vN,vP; in vec4 vC; in float vY;` + LIGHT + `void main(){ vec3 n=normalize(vN+vec3(0.,.25,0.)); vec3 c=mix(vC.rgb*1.2+.02,vec3(.3,.37,.18),.35)*(.72+.34*vY)*(.82+.36*vC.w)*(.78+.44*noise(vN.xz*3.1+vN.y*4.+vC.w*40.)); float nl=max(0.,dot(n,uSun)); o=vec4(finish(lit(c,n,mix(1.,shade(nl),.6))),1.); }`)); tm.frustumCulled = false; scene.add(tm);
      const ts = new T.Mesh(tg2, flatMat(TV + 'void main(){ float k=grown(); vec3 p=tree(k); gl_Position=k<=0.?vec4(2.,2.,2.,1.):uShM*vec4(p,1.); }')); ts.frustumCulled = false; cast.add(ts);
    }

    // ---------- dust: soft puffs that leave the foot of a house as it comes up
    const PU = 7, dp = new Float32Array(list.length * PU * 3), di = new Float32Array(list.length * PU * 2); list.forEach((b, i) => { for (let k = 0; k < PU; k++) { const a = (k + hash(i * 9 + k)) / PU * 6.2832, r = Math.max(3, b.rad * .8), o = (i * PU + k); dp.set([b.x + Math.cos(a) * r, 0, b.z + Math.sin(a) * r], o * 3); dp[o * 3 + 1] = ground(dp[o * 3], dp[o * 3 + 2]); di[o * 2] = i; di[o * 2 + 1] = a; } });
    const dg = new T.BufferGeometry(); dg.setAttribute('position', new T.BufferAttribute(dp, 3)); dg.setAttribute('aI', new T.BufferAttribute(di, 2)); const dust = new T.Points(dg, mat(HOUSE + `in vec2 aI; out float vO; void main(){ int id=int(aI.x+.5); vec4 a=texelFetch(uB,at(id,0),0),b=texelFetch(uB,at(id,1),0); float t=uSec-a.z+uSettle, k=1.-exp(-t*2.6); vec3 p=position+vec3(cos(aI.y),.0,sin(aI.y))*k*(1.5+b.w*.35); p.y+=.6+k*2.2; vec4 m=modelViewMatrix*vec4(p,1.); vO=smoothstep(0.,.12,t)*(1.-smoothstep(.25,1.35,t))*.5*step(b.z,.9999); float s=(1.6+k*4.2+b.w*.16)*uPx*uPr; if(t<=0.||t>1.4||s<1.) gl_Position=vec4(2.,2.,2.,1.); else gl_Position=projectionMatrix*m; gl_PointSize=min(s*${'uEye'}/max(1.,-m.z),160.); }`, `in float vO; void main(){ vec2 p=gl_PointCoord*2.-1.; float r=dot(p,p); if(r>1.) discard; o=vec4(mix(uFog,vec3(.96,.9,.78),.5)*(1.-.45*uNight),vO*(1.-r)*(1.-r)); }`, null, { transparent: true, depthWrite: false })); dust.material.uniforms.uEye = U.uEye = { value: 1 }; dust.material.vertexShader = 'uniform float uEye;\n' + dust.material.vertexShader; dust.frustumCulled = false; dust.renderOrder = 5; scene.add(dust);

    // ---------- order: the year is the data's; inside a year the houses come in rows, neighbour after neighbour
    const curve = (x, z) => { let u = cl(Math.floor((x / S + 1) * 512), 0, 1023), v = cl(Math.floor((z / S + 1) * 512), 0, 1023), d = 0; for (let s = 512; s > 0; s >>= 1) { const rx = u & s ? 1 : 0, ry = v & s ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (!ry) { if (rx) { u = 1023 - u; v = 1023 - v; } [u, v] = [v, u]; } } return d; };
    for (const b of list) { b.key = curve(b.x, b.z); } const byYear = new Map(); for (const b of list) { if (b.yearDoubt) { b.old = true; } const y = b.old ? 1900 : b.year ? Math.max(1900, b.year) : 0; if (!byYear.has(y)) { byYear.set(y, []); } byYear.get(y).push(b); }
    for (const [y, g] of byYear) { g.sort((a, b) => a.key - b.key); const rows = 1 + Math.floor(g.length / 34); g.forEach((b, k) => { const u = k / g.length * rows; b.when = y ? y + .04 + .9 * (u - Math.floor(u) + hash(k * 3 + y) * .03) / 1.03 : 2027; }); }
    const known = list.filter(b => b.year || b.old), years = known.map(b => b.when).sort((a, b) => a - b), before = y => { let a = 0, e = years.length; while (a < e) { const m = (a + e) >> 1; if (years[m] <= y) { a = m + 1; } else { e = m; } } return a; };
    const rank = [...list].sort((a, b) => a.when - b.when); rank.forEach((b, i) => { b.rank = i / list.length * .97; });

    // the lamp of a house: 0 = the first of the town
    function lamp(b, v) { const k = v === undefined ? b.rank : v; tab[b.i * 16 + 6] = k; tabTex.needsUpdate = true; for (let i = 0; i < F * F; i++) { if (near2[i] === b.i) { field[i * 4 + 2] = half(k); } } fieldTex.needsUpdate = true; }

    // the film gives every house its second; the ground field follows
    function timing(secOf, wave, core) {
      for (const b of list) { b.sec = secOf(b); const o = b.i * 16; tab[o + 2] = b.sec; tab[o + 6] = b.year || b.old ? b.rank : 1; } for (const e of extra) { if (e.late) { tab[e.i * 16 + 2] = e.late.sec; } } tabTex.needsUpdate = true; U.uWave.value.set(...wave); U.uCore.value.set(core[0], core[1]);
      for (let i = 0; i < F * F; i++) { const b = near2[i] >= 0 ? list[near2[i]] : null, o = i * 4; field[o] = half(b ? b.sec : 60); field[o + 1] = half(Math.min(2000, dist[i] * cell)); field[o + 2] = half(b ? b.rank : 1); } fieldTex.needsUpdate = true;
    }

    // ---------- the other pictures come while the film runs
    const levels = img => { const k = document.createElement('canvas'); k.width = k.height = 96; const g = k.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, 96, 96); const d = g.getImageData(0, 0, 96, 96).data, v = []; for (let i = 0; i < d.length; i += 4) { v.push((d[i] * .3 + d[i + 1] * .55 + d[i + 2] * .15) / 255); } v.sort((a, b) => a - b); return q => v[Math.floor(q * (v.length - 1))]; };
    if (small) { const q = levels(small); Q.uGain.value = cl(Math.log(.47) / Math.log(cl(q(.6), .05, .9)), .62, 1.15); }
    const place = (u, img, extra) => { if (!img) { return; } const t = tex(img); G.initTexture(t); u.value = t; if (extra) { extra(); } if (api.onpicture) { api.onpicture(); } };
    // A photo of 2048 points sent to the graphics card in one go stops the film for half a second: it goes in strips, one a frame
    const raws = [], nextFrame = () => new Promise(ok => { let d = 0; const go = () => { if (!d) { d = 1; ok(); } }; requestAnimationFrame(go); setTimeout(go, 120); });
    async function big(p) {
      const i = await Promise.resolve(p).catch(() => null); if (!i || gone) { return null; } if (!root.createImageBitmap) { return usable(i) ? { t: tex(i), q: levels(i) } : null; }
      try {
        const way = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, whole = await createImageBitmap(await (await fetch(i.src, { cache: 'force-cache' })).blob(), way), w = whole.width, h = whole.height, small2 = await createImageBitmap(whole, { resizeWidth: 96, resizeHeight: 96 }); if (!usable(small2)) { whole.close(); return null; }
        const gl = G.getContext(), g = gl.createTexture(), strip = Object.assign(document.createElement('canvas'), { width: w, height: 300 }), pen = strip.getContext('2d', { willReadFrequently: true }), bind = () => { G.state.activeTexture(gl.TEXTURE0); G.state.bindTexture(gl.TEXTURE_2D, g); };
        raws.push(g); bind(); gl.texStorage2D(gl.TEXTURE_2D, Math.floor(Math.log2(Math.max(w, h))) + 1, gl.RGBA8, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) { gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, G.capabilities.getMaxAnisotropy())); }
        // the smaller copies are made here too: some graphics cards take two seconds to make them
        const top = Math.floor(Math.log2(Math.max(w, h))); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, Math.max(0, top - 3));
        for (let l = 0; l <= Math.max(0, top - 3); l++) {
          const lw = Math.max(1, w >> l), lh = Math.max(1, h >> l), src = l ? await createImageBitmap(whole, { resizeWidth: lw, resizeHeight: lh, resizeQuality: 'medium' }) : whole, m = Math.max(1, Math.round(lh / 192));
          for (let k = 0; k < m; k++) { const y0 = Math.floor(k * lh / m), sh = Math.floor((k + 1) * lh / m) - y0; if (lh > 200) { await nextFrame(); } if (gone) { return null; } pen.clearRect(0, 0, lw, sh); pen.drawImage(src, 0, -y0); const b = pen.getImageData(0, 0, lw, sh).data; if (lh > 1000) { await nextFrame(); if (gone) { return null; } } bind(); for (const v of [gl.UNPACK_FLIP_Y_WEBGL, gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL]) { gl.pixelStorei(v, false); } gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage2D(gl.TEXTURE_2D, l, 0, y0, lw, sh, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(b.buffer)); }
          if (l) { src.close(); }
        }
        whole.close(); await nextFrame(); if (gone) { return null; } const t = new T.Texture(), pr = G.properties.get(t); pr.__webglTexture = g; pr.__webglInit = true; return { t, q: levels(small2) };
      } catch (e) { return usable(i) ? { t: tex(i), q: levels(i) } : null; }
    }
    let gone = false; const show = (u, b, extra) => { if (!b || gone) { return; } u.value = b.t; if (extra) { extra(b.q); } if (api.onpicture) { api.onpicture(); } };
    const has = { drawn: false, map: false, y56: false, today: !!small, done: false }, grow = { uHasA: first ? 1 : 0, uHasC: 0, uHasD: small ? 1 : 0 };   // a picture that arrives late comes in softly
    function ripen(k) { let more = false; for (const n2 in grow) { const d = grow[n2] - Q[n2].value; if (d > 0) { Q[n2].value = k >= 1 ? grow[n2] : Math.min(grow[n2], Q[n2].value + k); more = more || Q[n2].value < grow[n2]; } } return more; }
    P.small.then(i => { if (i && !small && !gone && !has.today) { place(Q.tD, i, () => { const q = levels(i); Q.uGain.value = cl(Math.log(.47) / Math.log(cl(q(.6), .05, .9)), .62, 1.15); grow.uHasD = 1; has.today = true; }); } });
    const photos = (async () => {
      let limit = 25000; const wait = async p => { const t0 = performance.now(), i = await late(p, limit); if (!i && performance.now() - t0 > limit - 50) { limit = 5000; } return i; };   // a server that did not answer once is given less time the next
      const [m, d] = await Promise.all([late(P.map, 12000), late(P.drawn, 12000)]); if (!m && !d && !small) { limit = 7000; } has.map = !!m; has.drawn = !!d; if (m || d) { place(Q.tB, m || d); place(Q.tA, d || m); grow.uHasA = 1; }
      const y = await big(wait(D.picture('y1956', box, 1600))); if (y) { show(Q.tC, y, q => { const lo = q(.03), hi = q(.97); Q.uLev.value.set(Math.min(.35, lo - .03), Math.max(lo + .35, hi + .02)); grow.uHasC = 1; has.y56 = true; }); }
      const now = await big(wait(D.picture('today', box, Math.min(max, 2048)))); if (now) { show(Q.tD, now); grow.uHasD = 1; has.today = true; }
      if (R > 330 && !opt.light) { const i = await big(wait(D.picture('today', ib, 2048))); if (i) { show(Q.tI, i, () => { Q.uIn.value = 1; }); } }
    })().catch(() => null).then(() => { has.done = true; if (api.onpicture && !gone) { api.onpicture(); } });

    // ---------- light of the hour. h: 0 early morning .. .5 noon .. 1 last sun; dark: 0..1 the evening of the last picture
    const mix3 = (v, a, b, k) => v.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k), noon = [1.02, .96, .86], low3 = [1.12, .83, .53];
    function light(h, dark, old, sun) {
      const e = Math.sin(Math.PI * cl(h, 0, 1)), el = .34 + .62 * e, az = sun === undefined ? -2.5 + 2.5 * h : sun; U.uSun.value.set(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));
      const k = 1 - e; mix3(U.uSunCol.value, noon, low3, k * .8); U.uSunCol.value.multiplyScalar(1 - dark * .93); mix3(U.uSkyCol.value, [.4 + .03 * old, .435 - .02 * old, .48 - .1 * old], [.42, .385, .36], k); if (dark) { const v = U.uSkyCol.value; v.lerp(new T.Vector3(.1, .12, .235), dark); } mix3(U.uGroundCol.value, [.26, .22, .17], [.09, .085, .13], dark); mix3(U.uFog.value, [.937, .894, .8], [.89, .915, .9], 1 - old); U.uFog.value.lerp(new T.Vector3(.975, .87, .72), k * .4 * (1 - dark)); U.uFog.value.lerp(new T.Vector3(.24, .205, .285), dark); U.uNight.value = dark;
    }
    const V = new T.Vector3();
    // ---------- names: a small label over a building or a street, painted with the picture so that it is also in the video
    const over = new T.Scene(), flatCam = new T.Camera(), signsOf = new Map(), pool = []; 
    function sign(text, soft) {
      const key = text + (soft ? '~' : ''); if (signsOf.has(key)) { return signsOf.get(key); } if (signsOf.size > 40) { for (const [k, v] of signsOf) { v.t.dispose(); signsOf.delete(k); break; } }
      const c2 = document.createElement('canvas'), g = c2.getContext('2d'), font = '600 40px Fredoka, "Trebuchet MS", system-ui, sans-serif'; g.font = font; let words = [text]; if (g.measureText(text).width > 560) { const w = text.split(' '); let k = 1, best = 1e9, at = 1; for (; k < w.length; k++) { const d = Math.max(g.measureText(w.slice(0, k).join(' ')).width, g.measureText(w.slice(k).join(' ')).width); if (d < best) { best = d; at = k; } } words = [w.slice(0, at).join(' '), w.slice(at).join(' ')]; }
      const tw = Math.min(900, Math.max(...words.map(t => g.measureText(t).width))), h = 30 + words.length * 46; c2.width = Math.ceil(tw + 56); c2.height = h; g.font = font; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = soft ? '#fff8eae0' : '#fff8ea'; g.beginPath(); g.roundRect(2, 2, c2.width - 4, h - 4, soft ? 16 : 26); g.fill(); g.fillStyle = '#5b3520'; words.forEach((t, k) => g.fillText(t, c2.width / 2, 15 + 23 + k * 46 + 3, 900));
      const t = new T.CanvasTexture(c2); t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.premultiplyAlpha = false; const o = { t, w: c2.width / 80 * 28, h: h / 80 * 28 }; signsOf.set(key, o); return o;   // size in points of a 360 wide screen
    }
    function tagMesh() { const g = new T.PlaneGeometry(1, 1), m = new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: { uBox: { value: new T.Vector4() }, uTip: { value: new T.Vector4() }, tT: { value: null }, uA: { value: 0 } }, vertexShader: 'uniform vec4 uBox; out vec2 q; void main(){ q=uv; gl_Position=vec4(uBox.xy+position.xy*uBox.zw,0.,1.); }', fragmentShader: 'uniform sampler2D tT; uniform float uA; uniform vec4 uTip; in vec2 q; out vec4 o; void main(){ vec4 c; if(uTip.w>.5) c=vec4(1.,.973,.918,1.); else c=texture(tT,q); o=vec4(c.rgb,c.a*uA); }', transparent: true, depthTest: false, depthWrite: false }); const e = new T.Mesh(g, m); e.frustumCulled = false; e.visible = false; over.add(e); return e; }
    function names(L, w, h, v) {   // L: [{ text, x, y, z, a, soft }]; the label stays inside the free part of the screen
      const ui = v.ui || 1; let n2 = 0; const boxes = []; for (const l of L || []) {
        if (l.a <= .01) { continue; } V.set(l.x, l.y, l.z).project(cam); if (V.z > 1) { continue; } const s = sign(l.text, l.soft), sw = Math.min(s.w * ui, w * .86), sh = s.h * ui * sw / (s.w * ui), px0 = (V.x + 1) / 2 * w, py = (1 - V.y) / 2 * h, up2 = l.soft ? 0 : 20 * ui, x = cl(px0, sw / 2 + 8 * ui, w - sw / 2 - 8 * ui), y = py - up2 - sh / 2, top = (v.ltop === undefined ? v.top || 0 : v.ltop) * h + 6 * ui, foot = h - (v.foot || 0) * h - 6 * ui;
        const seen2 = cl((y - sh / 2 - top) / (10 * ui), 0, 1) * cl((foot - py) / (14 * ui), 0, 1) * cl((px0 - (v.left || 0) * w) / (12 * ui), 0, 1) * cl((w - px0) / (12 * ui), 0, 1), a = l.a * seen2; if (a <= .01) { continue; } const box = [x - sw / 2 - 4, y - sh / 2 - 3, x + sw / 2 + 4, py]; if (boxes.some(b => b[0] < box[2] && b[2] > box[0] && b[1] < box[3] && b[3] > box[1])) { continue; } boxes.push(box);
        const put2 = (cx, cy, bw, bh, tip) => { const m = pool[n2] || (pool[n2] = tagMesh()); n2++; m.visible = true; const u = m.material.uniforms; u.uBox.value.set(cx / w * 2 - 1, 1 - cy / h * 2, bw / w * 2, bh / h * 2); u.tT.value = s.t; u.uA.value = a; u.uTip.value.w = tip ? 1 : 0; }; if (!l.soft) { put2(px0, py - up2 / 2, 2 * ui, up2, true); put2(px0, py, 5 * ui, 5 * ui, true); } put2(x, y, sw, sh, false);
      }
      for (let k = n2; k < pool.length; k++) { pool[k].visible = false; } return n2;
    }
    // the gold line: the marked houses are drawn alone in a small picture, and its edge is painted over the town
    let maskT = null; const gold = new Map(), maskScene = new T.Scene(), ring3 = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ glslVersion: T.GLSL3, transparent: true, depthTest: false, depthWrite: false, uniforms: { tM: { value: null }, uW: { value: new T.Vector2() } }, vertexShader: 'out vec2 q; void main(){ q=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: `uniform sampler2D tM; uniform vec2 uW; in vec2 q; out vec4 o; void main(){ float m=texture(tM,q).r, a=0., b=0.; for(int i=0;i<16;i++){ float w=float(i)*.392699; vec2 d=vec2(cos(w),sin(w))*uW; a=max(a,texture(tM,q+d).r); b=max(b,texture(tM,q+d*1.75).r); } float line=a*(1.-m), rim=b*(1.-m); o=vec4(mix(vec3(.36,.2,.06),vec3(1.,.77,.2),step(.02,line)*line),max(line,rim*.55)); }` }));
    ring3.frustumCulled = false; const ringScene = new T.Scene(); ringScene.add(ring3); let maskMesh = null, goldKey = '';
    const FLAT = { value: 0 }, maskMat = flatMat(RISE + `uniform float uFlat; void main(){ vec4 a,b; float age,up; vec3 p=rise(a,b,age,up); if(uFlat>.5){ age=1.; p=vec3(position4.x*${(32767 / HX).toFixed(4)},a.x+min(a.y,texelFetch(uB,at(who(),3),0).w)+.5,position4.z*${(32767 / HX).toFixed(4)}); } gl_Position=age<=0.?vec4(2.,2.,2.,1.):projectionMatrix*modelViewMatrix*vec4(p,1.); }`, { colorWrite: true, uniforms: Object.assign({ uFlat: FLAT }, U) });
    function golden(L) {   // which houses have the line
      const key = L.map(b => b.i).join(','); if (key === goldKey) { return; } goldKey = key; if (maskMesh) { maskScene.remove(maskMesh); maskMesh = null; } if (!L.length) { return; }
      const all2 = bg.index.array, g = new T.BufferGeometry(); let c2 = 0; for (const b of L) { c2 += ends[b.i] - (b.i ? ends[b.i - 1] : 0); } const ix = new Uint32Array(c2); c2 = 0; for (const b of L) { const a = b.i ? ends[b.i - 1] : 0; ix.set(all2.subarray(a, ends[b.i]), c2); c2 += ends[b.i] - a; }
      for (const k of ['position', 'position4', 'normal4', 'aW', 'aId']) { g.setAttribute(k, bg.attributes[k]); } g.setIndex(new T.BufferAttribute(ix, 1)); maskMesh = new T.Mesh(g, maskMat); maskMesh.frustumCulled = false; maskScene.add(maskMesh);
    }
    let wide = 0, tall = 0, ratio = 0, calls = 0;
    // v: w h ratio | yaw pitch dist tx tz lift | sec settle | hour dark old | haze rank | shift (part of the screen the picture moves up)
    function draw(w, h, v) {
      const pr = v.ratio || Math.min(2, root.devicePixelRatio || 1); if (w !== wide || h !== tall || pr !== ratio) { wide = w; tall = h; ratio = pr; G.setPixelRatio(pr); G.setSize(w, h, false); }
      if (v.year !== undefined && v.sec === undefined) { v = Object.assign({}, v, api.at(v.year)); }
      cam.aspect = w / h; cam.near = Math.max(1, v.dist * .04); cam.far = v.dist + R * 11; if (v.shift || v.side) { cam.setViewOffset(w, h, -(v.side || 0) * w, (v.shift || 0) * h, w, h); } else { cam.clearViewOffset(); } cam.updateProjectionMatrix();
      const ty = ground(v.tx, v.tz) + (v.lift || 0), cp = Math.cos(v.pitch); let cx = v.tx + Math.sin(v.yaw) * cp * v.dist, cz = v.tz + Math.cos(v.yaw) * cp * v.dist, cy = ty + Math.sin(v.pitch) * v.dist; if (Math.hypot(cx, cz) < R) { cy = Math.max(cy, ground(cx, cz) + 9); }
      cam.position.set(cx, cy, cz); cam.lookAt(v.tx, ty, v.tz); cam.updateMatrixWorld();
      U.uVeil.value.set(v.top || 0, v.left || 0, Math.floor(w * pr), Math.floor(h * pr)); U.uEyeP.value.set(cx, cy, cz); U.uSee.value.w = v.see || 0; U.uBare.value = v.bare || 0; houses.visible = hs.visible = !(v.bare > .995); U.uSec.value = v.sec; U.uSettle.value = v.settle || 0; light(v.hour === undefined ? .62 : v.hour, v.dark || 0, v.old === undefined ? 0 : v.old, v.sun); U.uRank.value = v.rank || 0; U.uHaze.value = (v.haze || 0) / (R * R); const eye = h * pr / (2 * Math.tan(cam.fov * Math.PI / 360)); U.uEye.value = v.dist; U.uPx.value = eye / v.dist / pr; U.uPr.value = pr;
      const Sr = Math.min(R * 1.04, v.dist * (v.pitch < .5 ? 1.7 : 1.15) + 40), tw = 2 * Sr / shSize, sx = Sr >= R ? 0 : v.tx, sz = Sr >= R ? 0 : v.tz;
      V.copy(U.uSun.value).multiplyScalar(R * 2.2); sunCam.left = sunCam.bottom = -Sr; sunCam.right = sunCam.top = Sr; sunCam.near = 1; sunCam.far = R * 4.4; sunCam.position.set(sx + V.x, V.y, sz + V.z); sunCam.lookAt(sx, 0, sz); sunCam.updateProjectionMatrix(); sunCam.updateMatrixWorld(); U.uShM.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse); U.uBias.value = Math.max(.35, tw * 1.7) / (R * 4.4);
      calls++; if (shSize) { G.setRenderTarget(shT); G.clear(); G.render(cast, sunCam); G.setRenderTarget(null); }
      FLAT.value = v.plan ? 1 : 0; if (maskMesh) { const mw = Math.floor(w * pr), mh = Math.floor(h * pr); if (!maskT || maskT.width !== mw || maskT.height !== mh) { if (maskT) { maskT.dispose(); } maskT = new T.WebGLRenderTarget(mw, mh, { depthBuffer: false, format: T.RedFormat }); } G.setRenderTarget(maskT); G.setClearColor(0, 1); G.clear(); G.render(maskScene, cam); G.setRenderTarget(null); }
      const fog = U.uFog.value; G.setClearColor(new T.Color().setRGB(fog.x, fog.y, fog.z, T.LinearSRGBColorSpace), 1); G.clear(); G.render(scene, cam);
      if (maskMesh) { const px2 = (v.ui || 1) * pr * 2.2, u = ring3.material.uniforms; u.tM.value = maskT.texture; u.uW.value.set(px2 / maskT.width, px2 / maskT.height); G.render(ringScene, flatCam); }
      if (names(v.labels, w, h, v)) { G.render(over, flatCam); }
    }
    function shadows(s) { if (s === shSize) { return; } shSize = s; U.uShOn.value = s ? 1 : 0; if (s) { shT.dispose(); shT = target(s); U.uSh.value = shT.depthTexture; } }

    const ray = new T.Raycaster();
    function aim(nx, ny) { ray.setFromCamera(new T.Vector2(nx, ny), cam); return [ray.ray.origin, ray.ray.direction]; }
    function floor(nx, ny) { const [o, d] = aim(nx, ny); let t = 0; for (let k = 0; k < 160; k++) { const x = o.x + d.x * t, z = o.z + d.z * t, y = o.y + d.y * t - ground(cl(x, -S, S), cl(z, -S, S)); if (y < .3) { return Math.hypot(x, z) < R * 1.4 ? [x, z] : null; } t += Math.max(.5, y * .7); if (t > R * 14) { return null; } } return null; }
    function pick(nx, ny, sec) {   // which house is under the finger
      const [o, d] = aim(nx, ny); let best = null, far = 1e9;
      for (const b of list) { if (b.sec > sec) { continue; } for (let k = 0; k <= 5; k++) { const t = (b.y + (b.h + 1) * k / 5 - o.y) / d.y; if (t < 0 || t > far) { continue; } const x = o.x + d.x * t, z = o.z + d.z * t; if (Math.hypot(x - b.x, z - b.z) > b.rad + 1) { continue; } if (b.rings.some(p => inside(p[0], x, z))) { best = b; far = t; } } }
      return best;
    }
    let homes = [], chosen = null; const ringed = () => golden([...new Set(chosen ? [chosen, ...homes] : homes)]);
    function mark(b) { chosen = b || null; U.uPick.value = b ? b.i : -1; if (b) { U.uSee.value.set(b.x, b.z, b.rad, U.uSee.value.w); U.uSeeY.value = b.y + Math.min(b.h, (tab[b.i * 16 + 15] || 0)) + .6; } ringed(); }
    function family(L) { homes = L || []; ringed(); }
    function project(x, y, z) { V.set(x, y, z).project(cam); return [V.x, V.y, V.z]; }
    function layer(sec, x, z) {
      const w = U.uWave.value, d = Math.hypot(x - U.uCore.value.x, z - U.uCore.value.y) / R * 1.5, t = (a, soft) => { const k = cl((sec - a - d) / soft, 0, 1); return k * k * (3 - 2 * k); };
      if (t(w.z, 2.2) * Q.uHasD.value > .5) { return 'today'; } if (t(w.y, .9) * Q.uHasC.value > .5) { return 'y1956'; } if (Q.uHasA.value < .5) { return ''; } return t(w.x, 1.1) > .5 ? has.map ? 'map' : has.drawn ? 'drawn' : '' : has.drawn ? 'drawn' : has.map ? 'map' : first ? 'map' : '';
    }
    function close() { gone = true; for (const g of raws) { G.getContext().deleteTexture(g); } scene.traverse(m => { if (m.geometry) { m.geometry.dispose(); m.material.dispose(); } }); for (const o of signsOf.values()) { o.t.dispose(); } if (maskT) { maskT.dispose(); } for (const u of [...Object.values(Q), ...Object.values(U)]) { if (u.value && u.value.isTexture) { u.value.dispose(); } } shT.dispose(); G.dispose(); G.forceContextLoss(); }
    const warm = async () => { if (!G.compileAsync) { return; } const to = new Promise(r => setTimeout(r, 9000)); await Promise.race([Promise.all([G.compileAsync(scene, cam), G.compileAsync(cast, sunCam)]).catch(() => null), to]); };
    const api = { R, S, scene, cast, list, count: known.length, whole: all.length, before, draw, pick, floor, aim, mark, project, owner, near: (lon, lat, far) => near(X(lon), Z(lat), far || 40), X, Z, ground, timing, shadows, engrave, family, lamp, ripen, places, streets: (roads || []).map(q => ({ name: q[0], x: X(q[2]), z: Z(q[1]) })).filter(q => Math.hypot(q.x, q.z) < R * .85), monuments: extra, get chosen() { return chosen; }, face: a => { PLATE.uFace.value = Math.PI / 2 - a; }, centre: c, has, photos, tris, trees: trees.length, cam, close, G, layer, onpicture: null, at: y => ({ sec: y - 1890, hour: .6 }), signs: list.filter(b => b.mark) };
    api.timing(b => b.when - 1890, [35, 66, 104, 0], [0, 0]); await rest(); await warm(); tell(1); return api;
  }
  root.Town = { build };
})(window);
