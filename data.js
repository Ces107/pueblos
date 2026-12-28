// Everything a town is made of. Our own files (made by tools/pack.py and tools/facts.py, next to this file): pack/index.json, pack/villages.json, pack/<pp>/<id>.bin, pack/<pp>/<ine>.json
// Old maps and photos come from the IGN and the relief from the Terrarium tiles, asked for by the page itself.
//
//   TownData.list()         -> [{ id, name, slug (its address: it never changes), n, prov, lon, lat, pop, main, alt }]  the 8,132 municipalities. main = its main town when it has another name, alt = other names that lead there. n = buildings in the municipality, pop = people in 2026
//   TownData.villages()     -> [{ id, name, n, prov, of, ofName, lon, lat, pop }]  other villages of a council (id '36049-010501', of = '36049'). n = buildings of its piece. A second file, 350 kB
//   TownData.find(text)     -> at most 8 of both, the best first; looks in the villages only when the text has 3 letters or more
//   TownData.buildings(id)  -> the houses of the round piece: [{ ref, year (0 = no year we trust: it stands from the first second), reg (the year of the register), why ('' | 'bulk' | 'name' | 'odd'), mon, use, ruin, homes, floors, guess, top, polys: [[Float64Array lon,lat,...]], lon, lat }]
//                              floors: above the ground, from the land register; guess true = ours, not the register's; floors 0 = everything is under the ground
//                              top: how many floors higher its highest part goes (a tower, a lift house). The array also has .centre { lon, lat, R }, .name, .id, .capital,
//                              .bulk [[year, buildings, 1 = counted in this village only], ...]: years the register gives to a large part of the place (tools/dates.py)
//   TownData.dateLine(b, B) -> { es, en } one true sentence about its date      TownData.title(t) -> «Panes, capital de Peñamellera Baja»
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
    const a = name.split(/[/|]/).map(flat); return [...new Set(a.concat(a.map(k => k.replace(ART, '')), flat(name.split('|')[0])))];
  }
  async function list() {
    if (!towns) { const j = await json('index.json'); towns = j.t.map(a => ({ id: a[0], name: a[1], n: a[2], pop: a[3], lon: a[4], lat: a[5], prov: j.prov[a[0].slice(0, 2)], main: a[7] ? a[6] : '', alt: [a[6], ...(a[8] || '').split('|')].filter(Boolean), keys: keys([a[1], a[6], a[8]].filter(Boolean).join('|')) })); }
    if (!towns[0].slug) {   // the same rule as make_pages.py; 'slug' in index.json: the ones whose name changed keep the address of the old name
      const old = (await json('index.json')).slug || {}, s = x => flat(x).replace(/ /g, '-'), n = new Map(); for (const t of towns) { if (!old[t.id]) { const k = s(t.name); n.set(k, (n.get(k) || 0) + 1); } }
      const near = p => s(/^Araba/.test(p) ? p : p.split('/')[0]); for (const t of towns) { const k = s(t.name); t.slug = old[t.id] || (n.get(k) > 1 ? k + '-' + near(t.prov) : k); }
    }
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
  const sound = k => k.replace(/ /g, '').replace(/^sant(?=[bcdfgjlmnpqrv])/, 'san').replace(/tx|ch/g, '%').replace(/tz/g, 's').replace(/h/g, '').replace(/ll/g, 'y').replace(/[vw]/g, 'b').replace(/qu(?=[ei])|k|c(?![ei])/g, 'k').replace(/[zc]/g, 's').replace(/gu(?=[ei])/g, 'g').replace(/g(?=[ei])/g, 'j').replace(/n(?=[pb])/g, 'm').replace(/y$/, 'i').replace(/(.)\1/g, '$1');
  const ROW = [0, 0, 0].map(() => new Uint8Array(200));
  function far(a, b, max) {   // how many letters are different; two that changed places count one
    if (Math.abs(a.length - b.length) > max) { return 9; }
    let [p2, p1, c] = ROW; const m = b.length; for (let j = 0; j <= m; j++) { p1[j] = j; }
    for (let i = 1; i <= a.length; i++) {
      const x = a.charCodeAt(i - 1); let low = c[0] = i; for (let j = 1; j <= m; j++) { const y = b.charCodeAt(j - 1); let v = p1[j - 1] + (x === y ? 0 : 1); if (p1[j] + 1 < v) { v = p1[j] + 1; } if (c[j - 1] + 1 < v) { v = c[j - 1] + 1; } if (i > 1 && j > 1 && x === b.charCodeAt(j - 2) && a.charCodeAt(i - 2) === y && p2[j - 2] + 1 < v) { v = p2[j - 2] + 1; } c[j] = v; if (v < low) { low = v; } }
      if (low > max) { return 9; } const t = p2; p2 = p1; p1 = c; c = t;
    }
    return p1[b.length];
  }
  function alike(L, k) {   // when no name has those letters: the ones that sound the same, or have one or two letters wrong
    const set = w => { let m = 0; for (let i = 0; i < w.length; i++) { m |= 1 << w.charCodeAt(i) % 31; } return m; }, bits = m => { let n = 0; while (m) { m &= m - 1; n++; } return n; };   // which letters it has: most names are put aside by this alone
    k = k.replace(ART, ''); const s = sound(k), c = k.replace(/ /g, ''), C = set(c), max = c.length < 5 ? 0 : c.length < 9 ? 1 : 2, out = [];
    for (const t of L) {
      t.snd = t.snd || t.keys.map(x => { const w = x.replace(/ /g, ''); return [sound(x), w, set(w)]; }); let r = 9;
      for (const [y, x, m] of t.snd) { r = Math.min(r, y === s ? 0 : s.length > 3 && y.startsWith(s) ? 1 : 9); if (max && r > 1 && x.length >= c.length - max && bits(C & ~m) <= max) { const d = far(c, x, max), e = c.length > 5 && x.length > c.length ? far(c, x.slice(0, c.length), max) : 9; r = Math.min(r, d <= max ? 1 + d : 9, e <= max ? 1.6 + e : 9); } }
      if (r < 9) { r += t.of ? .5 : 0; out.push([r, -(t.pop || 0), t, r]); }
    }
    return out;
  }
  async function find(q) {
    q = q.slice(0, 90).replace(/^\s*(.+?)\s*[,(]\s*(el|la|los|las|els|les|lo|l|o|a|os|as|es|sa|ses)['’]?\s*\)?\s*$/i, '$1')   // 'Rozas, Las', 'Coruña (A)'
      .replace(/^\s*sta\.?\s+/i, 'Santa ').replace(/^\s*sto\.?\s+/i, 'Santo ').replace(/^\s*(?:st\.|s\.)\s*(?=\S)/i, 'San ');
    let k = flat(q), where = ''; if (!k) { return []; }
    const m = q.match(/^(.+?)[,(]\s*([^,)]+)\)?\s*$/); if (m && flat(m[1]) && flat(m[2])) { k = flat(m[1]); where = flat(m[2]); }   // 'Villanueva, Badajoz' or 'Villanueva (Badajoz)'
    k = CAST[k] || k;
    const rank = t => { let r = 9; for (const x of t.keys) { if (!x.includes(k)) { continue; } r = Math.min(r, x === k ? 0 : x.startsWith(k + ' ') ? 1 : x.startsWith(k) ? 2 : (' ' + x).includes(' ' + k) ? 3 : k.length > 3 && x.includes(k) ? 5 : 9); } return r; };
    const here = t => !where || (' ' + flat(t.prov + ' ' + (t.ofName || ''))).includes(' ' + where), row = (t, add) => { const r = rank(t) + add; return [r, -(t.pop || 0), t, r - (r < 4 ? Math.min(2.3, Math.log10(1 + (t.pop || 0)) * .46) : 0)]; };   // many small places called Santiago come after Santiago de Compostela
    let L = (await list()).filter(here).map(t => row(t, 0));
    if (k.length > 2) { L = L.concat((await villages().catch(() => [])).filter(here).map(t => row(t, .5))); }
    L = L.filter(r => r[0] < 9); if (/\S\/./.test(q) && !L.some(r => r[0] < 4.6)) { return find(q.split('/')[0]); } if (k.length > 3 && !L.some(r => r[0] < 4.6)) { let M = alike((await list()).filter(here), k); if (!M.length) { M = alike((small || []).filter(here), k); } L = M.concat(L.map(r => [r[0] + 5, r[1], r[2], r[3] + 5])); }
    return L.sort((a, b) => a[3] - b[3] || a[1] - b[1]).slice(0, 8).map(r => r[2]);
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
    const bulk = h.bulk || [], many = new Set(bulk.map(x => x[0])), M = h.mon || {};
    const out = shape.map((P, i) => {
      const polys = P.map(g => g.map(ring)), reg = year[i] ? year[i] + 1000 : 0, m = M[i]; let y = reg, why = '';
      if (m && m[1] !== reg) { y = m[1]; why = 'name'; } else if (many.has(reg)) { y = reg < 1900 ? reg : 0; why = 'bulk'; } else if (reg && reg < 1200 && !m) { y = 0; why = 'odd'; }
      const o = { ref: ref[i], year: y, reg, why, use: USES[use[i] & 7], ruin: use[i] > 7, homes: homes[i], floors: floors[i] >> 1, guess: !!(floors[i] & 1), top: top[i], polys, lon: polys[0][0][0], lat: polys[0][0][1] };
      if (why && !y) { o.yearDoubt = true; }   // the film lets it stand from the first second
      if (m) { o.mon = { name: m[0].charAt(0).toUpperCase() + m[0].slice(1), year: m[1], precision: m[2] === 7 ? 'century' : m[2] === 8 ? 'decade' : 'year', src: m[6] || (why === 'name' && m[1] ? 'Wikidata' : 'Catastro'), text: m[5] || '' }; } return o;
    });
    beside(out, h.lat);
    out.centre = { lon: h.lon, lat: h.lat, R: h.r }; out.id = h.id; out.name = h.name; out.bulk = bulk; out.capital = ''; if (!id.includes('-')) { const t = towns && towns.find(x => x.id === id); if (t) { out.capital = t.main; } } return out;
  }
  // A building without any year (half of Gipuzkoa, a quarter of Navarra): in an old quarter it stands from the start; elsewhere b.beside = the middle year of the dated buildings within 80 m, only for the film
  function beside(L, lat) {
    const none = L.filter(b => !b.reg && !b.year); if (!none.length) { return; }
    const kx = Math.cos(lat * Math.PI / 180) * 111320, S = 80, G = new Map(), at = b => [b.lon * kx, b.lat * KY], key = (x, y) => Math.floor(x / S) + ' ' + Math.floor(y / S);
    for (const b of L) { const y = b.year || (b.yearDoubt ? 1900 : 0); if (y) { const [p, q] = at(b), k = key(p, q); if (!G.has(k)) { G.set(k, []); } G.get(k).push([p, q, y]); } }
    for (const b of none) {
      const [p, q] = at(b), n = []; for (let i = -1; i < 2; i++) { for (let j = -1; j < 2; j++) { for (const g of G.get(key(p + i * S, q + j * S)) || []) { if (Math.hypot(g[0] - p, g[1] - q) <= S) { n.push(g[2]); } } } }
      if (n.length < 4) { continue; } n.sort((x, y) => x - y); const m = n[n.length >> 1]; if (m <= 1950) { b.yearDoubt = true; } else { b.beside = m; }
    }
  }
  // One finished sentence about the date of a building, the same for the card, the video and the book
  const ROMAN = n => ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'][n], nth = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
  const say = (es, en) => ({ es, en }), es = n => n.toLocaleString('es-ES', { useGrouping: 'always' }), en = n => n.toLocaleString('en-GB');
  function dateLine(b, B) {
    const r = b.reg === undefined ? b.year : b.reg;
    const many = (B && B.bulk || []).find(x => x[0] === r);
if (b.mon && b.mon.text) {   // looked up by hand; the source is in mon.src
      const w = b.mon.text, reg = r && r !== b.year ? [` El Catastro pone ${r}.`, ` The land registry says ${r}.`] : ['', ''], by = /wikipedia/i.test(b.mon.src) ? ['según Wikipedia', 'according to Wikipedia'] : ['según los documentos consultados', 'according to written sources'];
      if (w === 'empty') { return say(`El Catastro pone ${r}, pero en la foto aérea de 1956 aquí no había ningún edificio.`, `The land registry says ${r}, but in the aerial photo of 1956 there was no building here.`); }
      return b.year ? say(`Es ${/^\d/.test(w) ? 'de' : 'del'} ${w}, ${by[0]}.` + reg[0], (/^siglo/.test(w) ? `It is from the ${nth(Math.ceil(b.year / 100))} century, ${by[1]}.` : `It is from ${b.year}, ${by[1]}.`) + reg[1]) : say(`No sabemos cuándo se construyó.` + reg[0], `We do not know when it was built.` + reg[1]);
    }
    if (b.why === 'name' && b.year) {
      const c = Math.ceil(b.year / 100), k = b.mon.precision, reg = r ? [` El Catastro pone ${r}.`, ` The land registry says ${r}.`] : ['', ''];
      return say((k === 'century' ? `Es del siglo ${ROMAN(c)}, según Wikidata.` : k === 'decade' ? `Es de hacia ${b.year}, según Wikidata.` : `Es del año ${b.year}, según Wikidata.`) + reg[0], (k === 'century' ? `It is from the ${nth(c)} century, according to Wikidata.` : k === 'decade' ? `It is from around ${b.year}, according to Wikidata.` : `It is from ${b.year}, according to Wikidata.`) + reg[1]);
    }
    if (b.why === 'name' && !many) { return r > 1950 ? say(`El Catastro pone ${r}, que puede ser el año de una reforma. No sabemos cuándo se construyó.`, `The land registry says ${r}, which may be the year of building work. We do not know when it was built.`) : say(`El Catastro pone ${r}. Puede ser más antiguo: no sabemos cuándo se construyó.`, `The land registry says ${r}. It may be older: we do not know when it was built.`); }
    if (b.why === 'bulk' || many) { const k = many || [r, 0, 0]; return say(`El Catastro da la misma fecha, ${r}, a ${es(k[1])} edificios de este ${k[2] ? 'pueblo' : 'municipio'}. Muchos pueden ser más antiguos.`, `The land registry gives the same date, ${r}, to ${en(k[1])} buildings in this ${k[2] ? 'village' : 'municipality'}. Many may be older.`); }
    if (b.why === 'odd') { return say(`El Catastro pone ${r}. Puede ser un error al escribir el año.`, `The land registry says ${r}. It may be a mistake in writing the year.`); }
    if (!r) { return b.placed ? say('El Catastro no dice en qué año se construyó. Aquí aparece a la vez que los edificios de al lado.', 'The land registry does not say when it was built. Here it appears together with the buildings next to it.') : say('El Catastro no dice en qué año se construyó.', 'The land registry does not say when it was built.'); }
    if (r === 1900) { return say('Es de 1900 o anterior, según el Catastro.', 'It is from 1900 or earlier, according to the land registry.'); }
    if (r < 1900) { return say(`El Catastro pone ${r}. Las fechas tan antiguas suelen ser aproximadas.`, `The land registry says ${r}. Dates this old are often approximate.`); }
    if (r % 10 === 0) { return say(`El Catastro pone ${r}. Los años acabados en 0 suelen ser aproximados.`, `The land registry says ${r}. Years ending in 0 are often approximate.`); }
    return say(`Se construyó en ${r}, según el Catastro.`, `It was built in ${r}, according to the land registry.`);
  }
  const title = t => t.main ? `${t.main}, capital de ${t.name}` : t.name;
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
  root.TownData = { list, villages, find, title, buildings, dateLine, centre, facts, picture, relief };
})(window);
