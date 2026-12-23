// Everything a town is made of. Our own files (made by tools/pack.py and tools/facts.py, next to this file): pack/index.json, pack/villages.json, pack/<pp>/<id>.bin, pack/<pp>/<ine>.json
// Old maps and photos come from the IGN and the relief from the Terrarium tiles, asked for by the page itself.
//
//   TownData.list()         -> [{ id, name, n, prov, lon, lat, pop }]  the 8,131 municipalities. n = buildings in the municipality, pop = people in 2026
//   TownData.villages()     -> [{ id, name, n, prov, of, ofName, lon, lat, pop }]  other villages of a council (id '36049-010501', of = '36049'). n = buildings of its piece. A second file, 350 kB
//   TownData.find(text)     -> at most 8 of both, the best first; looks in the villages only when the text has 3 letters or more
//   TownData.buildings(id)  -> the houses of the round piece: [{ ref, year (0 = not known), use, ruin, homes, floors, guess, top, polys: [[Float64Array lon,lat,...]], lon, lat }]
//                              floors: above the ground, from the land register; guess true = ours, not the register's; floors 0 = everything is under the ground
//                              top: how many floors higher its highest part goes (a tower, a lift house). The array also has .centre { lon, lat, R }, .name, .id
//   TownData.centre(B)      -> { lon, lat, R }  middle and radius in metres of the piece, chosen so that the old town is well inside
//   TownData.facts(id)      -> see tools/facts.py: { pop: [[1842, 601], ...], lines: { es: [...], en: [...] }, years: [[1900, 1901, ...], [616, 3, ...]] (whole municipality), ... }; works for villages too
//   TownData.picture(layer, box, px), TownData.relief(box)
// window.TOWN_BASE changes the folder; without it, the folder of this file.
(function (root) {
  'use strict';
  const me = document.currentScript && document.currentScript.src, BASE = root.TOWN_BASE || (me ? me.replace(/[^/]*$/, '') : ''), PACK = BASE + 'pack/', IGN = 'https://www.ign.es/';
  const LAYERS = {
    drawn: ['wms/minutas-cartograficas', 'Minutas'], map: ['wms/primera-edicion-mtn', 'MTN50'],
    y1956: ['wms/pnoa-historico', 'AMS_1956-1957'], today: ['wms-inspire/pnoa-ma', 'OI.OrthoimageCoverage']
  };
  const USES = ['', '1_residential', '2_agriculture', '3_industrial', '4_1_office', '4_2_retail', '4_3_publicServices', '5_ancillary'];
  const flat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(), KY = 110574;
  const got = new Map();   // one request each, kept; a failed one can be asked for again
  function json(u) { if (!got.has(u)) { got.set(u, fetch(PACK + u).then(r => { if (!r.ok) { throw new Error(u + ' ' + r.status); } return r.json(); }).catch(e => { got.delete(u); throw e; })); } return got.get(u); }

  // ---------- the names
  let towns = null, small = null;
  const ART = /^(el|la|los|las|els|les|l|o|a|os|as|es|sa|ses|n|en) /;
  function keys(name) {   // 'Elx/Elche' answers to both; 'La Selva del Camp' also to 'selva del camp'
    const a = name.split('/').map(flat); return [...new Set(a.concat(a.map(k => k.replace(ART, '')), flat(name)))];
  }
  async function list() {
    if (!towns) { const j = await json('index.json'); towns = j.t.map(a => ({ id: a[0], name: a[1], n: a[2], pop: a[3], lon: a[4], lat: a[5], prov: j.prov[a[0].slice(0, 2)], keys: keys(a[1]) })); }
    return towns;
  }
  async function villages() {
    if (!small) {
      const [j, l] = await Promise.all([json('villages.json'), list()]), by = new Map(l.map(t => [t.id, t])); small = [];
      for (const ine in j) { const o = by.get(ine); if (!o) { continue; } for (const a of j[ine]) { small.push({ id: ine + '-' + a[0], name: a[1], n: a[2], pop: a[3], lon: a[4], lat: a[5], prov: o.prov, of: ine, ofName: o.name, keys: keys(a[1]) }); } }
    }
    return small;
  }
  const CAST = { coruna: 'a coruna', 'la coruna': 'a coruna', lerida: 'lleida', gerona: 'girona', orense: 'ourense', poyo: 'poio', villagarcia: 'vilagarcia', 'villagarcia de arosa': 'vilagarcia de arousa', rianjo: 'rianxo', ribadavia: 'ribadavia', arosa: 'arousa', mahon: 'mao', ibiza: 'eivissa', ciudadela: 'ciutadella', fuenterrabia: 'hondarribia', mondragon: 'arrasate', vergara: 'bergara', oyarzun: 'oiartzun', guetaria: 'getaria', guecho: 'getxo', baracaldo: 'barakaldo', santurce: 'santurtzi', guernica: 'gernika', bermeo: 'bermeo', lequeitio: 'lekeitio', 'san baudilio': 'sant boi' };   // names in Spanish that the official list no longer has
  async function find(q) {
    let k = flat(q), where = ''; if (!k) { return []; }
    const m = q.match(/^(.+?)[,(]\s*([^,)]+)\)?\s*$/); if (m && flat(m[1]) && flat(m[2])) { k = flat(m[1]); where = flat(m[2]); }   // 'Villanueva, Badajoz' or 'Villanueva (Badajoz)'
    k = CAST[k] || k;
    const rank = t => { let r = 9; for (const x of t.keys) { r = Math.min(r, x === k ? 0 : x.startsWith(k + ' ') ? 1 : x.startsWith(k) ? 2 : (' ' + x).includes(' ' + k) ? 3 : k.length > 3 && x.includes(k) ? 5 : 9); } return r; };
    const here = t => !where || (' ' + flat(t.prov + ' ' + (t.ofName || ''))).includes(' ' + where), row = (t, add) => { const r = rank(t) + add; return [r, -(t.pop || 0), t, r - (r < 4 ? Math.min(2.3, Math.log10(1 + (t.pop || 0)) * .46) : 0)]; };   // many small places called Santiago come after Santiago de Compostela
    let L = (await list()).filter(here).map(t => row(t, 0));
    if (k.length > 2) { L = L.concat((await villages().catch(() => [])).filter(here).map(t => row(t, .5))); }
    return L.filter(r => r[0] < 9).sort((a, b) => a[3] - b[3] || a[1] - b[1]).slice(0, 8).map(r => r[2]);
  }

  // ---------- the houses. The shape of the file is told at the top of tools/pack.py
  async function buildings(id) {
    const r = await fetch(PACK + id.slice(0, 2) + '/' + id + '.bin'); if (!r.ok) { throw new Error('town ' + id + ' ' + r.status); }
    let raw = new Uint8Array(await r.arrayBuffer()); if (raw[0] === 31 && raw[1] === 139) { raw = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }   // some servers open it by themselves
    if (raw[0] !== 84 || raw[1] !== 51) { throw new Error('town ' + id + ': other format'); }
    const hl = raw[2] | raw[3] << 8 | raw[4] << 16 | raw[5] << 24, h = JSON.parse(new TextDecoder().decode(raw.subarray(6, 6 + hl))), n = h.n; let p = 6 + hl;
    const num = () => { let v = 0, s = 0, c; do { c = raw[p++]; v |= (c & 127) << s; s += 7; } while (c > 127); return v; }, zig = () => { const v = num(); return v & 1 ? -(v + 1) / 2 : v / 2; };
    const col = f => { const a = new Int32Array(n); for (let i = 0; i < n; i++) { a[i] = f(); } return a; };
    const year = col(num), use = col(num), homes = col(num), floors = col(num), top = col(num); let ref;
    if (h.refs) { ref = h.refs.split(' '); } else { const s = h.sheets.split(' '); let v = 0; const d = col(() => v += zig()), k = col(num); ref = Array.from(d, (x, i) => h.odd[i] || String(x).padStart(7, '0') + s[k[i]]); }
    const shape = [], len = []; let pts = 0; for (let i = 0; i < n; i++) { const P = []; for (let k = num(); k > 0; k--) { const g = []; for (let m = num(); m > 0; m--) { const c = num(); g.push(c); len.push(c); pts += c; } P.push(g); } shape.push(P); }
    const kx = 5 * Math.cos(h.lat * Math.PI / 180) * 111320, ky = 5 * KY, X = new Float64Array(pts), Y = new Float64Array(pts); let v = 0;
    for (let i = 0; i < pts; i++) { v += zig(); X[i] = h.lon + v / kx; } v = 0; for (let i = 0; i < pts; i++) { v += zig(); Y[i] = h.lat + v / ky; }
    let at = 0; const ring = c => { const o = new Float64Array(c * 2); for (let i = 0; i < c; i++, at++) { o[i * 2] = X[at]; o[i * 2 + 1] = Y[at]; } return o; };
    const out = shape.map((P, i) => { const polys = P.map(g => g.map(ring)); return { ref: ref[i], year: year[i] ? year[i] + 1000 : 0, use: USES[use[i] & 7], ruin: use[i] > 7, homes: homes[i], floors: floors[i] >> 1, guess: !!(floors[i] & 1), top: top[i], polys, lon: polys[0][0][0], lat: polys[0][0][1] }; });
    out.centre = { lon: h.lon, lat: h.lat, R: h.r }; out.id = h.id; out.name = h.name; return out;
  }
  function centre(B) { if (B.centre) { return B.centre; } let x = 0, y = 0; for (const b of B) { x += b.lon / B.length; y += b.lat / B.length; } return { lon: x, lat: y }; }

  async function facts(id) {
    const [ine, v] = id.split('-'), j = await json(ine.slice(0, 2) + '/' + ine + '.json'); if (!v) { return j; }
    const f = (j.villages || {})[v]; return f ? Object.assign({ of: { id: ine, name: j.name } }, f) : null;
  }

  // ---------- pictures and relief
  function picture(layer, b, px) {
    const [svc, name] = LAYERS[layer], u = `${IGN}${svc}?service=WMS&version=1.3.0&request=GetMap&styles=&crs=EPSG:4326&layers=${name}&bbox=${b.s},${b.w},${b.n},${b.e}&width=${px}&height=${px}&format=image/jpeg`;
    return image(u);
  }
  const image = u => new Promise((ok, no) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = () => no(new Error('picture ' + u)); i.src = u; });
  async function relief(b) {   // -> f(lon, lat) in metres
    const Z = 14, n = 2 ** Z, X = lon => (lon + 180) / 360 * n, Y = lat => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n;
    const x0 = Math.floor(X(b.w)), x1 = Math.floor(X(b.e)), y0 = Math.floor(Y(b.n)), y1 = Math.floor(Y(b.s)), W = (x1 - x0 + 1) * 256, H = (y1 - y0 + 1) * 256;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), all = [];
    for (let x = x0; x <= x1; x++) { for (let y = y0; y <= y1; y++) { all.push(image(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`).then(i => g.drawImage(i, (x - x0) * 256, (y - y0) * 256), () => null)); } }
    await Promise.all(all); const d = g.getImageData(0, 0, W, H).data, h = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) { h[i] = d[i * 4 + 3] ? d[i * 4] * 256 + d[i * 4 + 1] + d[i * 4 + 2] / 256 - 32768 : 0; }
    const at = (x, y) => h[Math.max(0, Math.min(H - 1, y)) * W + Math.max(0, Math.min(W - 1, x))];
    return (lon, lat) => { const x = (X(lon) - x0) * 256 - .5, y = (Y(lat) - y0) * 256 - .5, i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v; };
  }
  root.TownData = { list, villages, find, buildings, centre, facts, picture, relief };
})(window);
