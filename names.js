/* Which place is it? One search for the pages of cesio.es and for Teselo (enciende/site/names.js is the only one to edit; the copies are made from it).
 *   const B = TownNames.book(json)          json(file) -> Promise of what is in it: 'index.json' and 'villages.json' of Spain, 'mx.json' of another country
 *   B.list(cc) B.villages()                 the councils of Spain (or the towns of a country), and the villages of the councils
 *   TownNames.said(place, text)             -> [what to write, what goes under it]: the name that was typed when the place has it («Panes», «Peñamellera Baja, Asturias»)
 *   B.find(text, { cc, first })             -> at most 8, the best first. cc: the country looked in ('es'); first(rows): the councils at once, while the list of the villages comes
 * A place: { id, name, main: the main town of a council when it has another name, alt: other names it answers to, slug, n: houses, pop, lon, lat, prov: province or region,
 *            cc, of and ofName: the council of a village, near: true = nothing has that name, this one is written nearly the same }
 * The other names (Lérida, La Coruña, Llodio) are in the lists themselves: tools/names_2026.py of the towns puts them there. No libraries, nothing of the page is touched. */
(function (root) {
  'use strict';
  const flat = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const slug = (s) => flat(s).replace(/ /g, '-');
  const ART = /^(?:el|la|los|las|els|les|l|o|a|os|as|es|sa|ses|n|en) /;
  // names in Spanish that the official list no longer has, for those that stand inside a longer name too
  const CAST = { coruna: 'a coruna', 'la coruna': 'a coruna', lerida: 'lleida', gerona: 'girona', orense: 'ourense', poyo: 'poio', villagarcia: 'vilagarcia', 'villagarcia de arosa': 'vilagarcia de arousa', rianjo: 'rianxo', arosa: 'arousa',
    mahon: 'mao', ibiza: 'eivissa', ciudadela: 'ciutadella', fuenterrabia: 'hondarribia', mondragon: 'arrasate', vergara: 'bergara', oyarzun: 'oiartzun', guetaria: 'getaria', guecho: 'getxo', baracaldo: 'barakaldo', santurce: 'santurtzi',
    guernica: 'gernika', lequeitio: 'lekeitio', 'san baudilio': 'sant boi' };
  const SHORT = new Map(Object.entries({ sta: 'santa', sto: 'santo', sn: 'san', vva: 'villanueva', vvo: 'villanuevo', pto: 'puerto', cd: 'ciudad', gral: 'general', ntra: 'nuestra', sra: 'senora', fco: 'francisco', ma: 'maria', gpe: 'guadalupe' }));
  const LAND = { es: ['espana', 'spain'], mx: ['mexico', 'mejico'], ar: ['argentina'], co: ['colombia'], pe: ['peru'], ve: ['venezuela'], cl: ['chile'], ec: ['ecuador'], gt: ['guatemala'], cu: ['cuba'], bo: ['bolivia'], do: ['republica dominicana', 'dominicana'],
    hn: ['honduras'], py: ['paraguay'], sv: ['el salvador', 'salvador'], ni: ['nicaragua'], cr: ['costa rica'], pa: ['panama'], uy: ['uruguay'], pr: ['puerto rico'], br: ['brasil', 'brazil'], pt: ['portugal'], us: ['estados unidos', 'united states', 'usa'] };

  // ---------------- the lists ----------------
  // 'Elx/Elche' answers to both, 'La Selva del Camp' to 'selva del camp' too
  function keysOf(names) {
    const out = new Set();
    for (const x of names.filter(Boolean)) {
      for (const p of [...x.split(/[/|]/), x.split('|')[0]]) { const k = flat(p); out.add(k); out.add(k.replace(ART, '')); }
    }
    out.delete('');
    return [...out];
  }
  // an address never changes: `old` has those whose name did; the province is added when two are called the same
  const near = (p) => slug(p.startsWith('Araba') ? p : p.split('/')[0]);
  function addresses(l, old) {
    const n = new Map();
    for (const t of l.filter((x) => !old[x.id])) { const k = slug(t.name); n.set(k, (n.get(k) || 0) + 1); }
    for (const t of l) { const k = slug(t.name); t.slug = old[t.id] || (n.get(k) > 1 ? k + '-' + near(t.prov) : k); }
    return l;
  }
  // the other names of a council. The ones that begin as its own do (Elche, Elx) are as good as its own; the rest are mostly parts of it (Santiago, in Lorca): `part`
  function others(name, main, l) {
    const own = new Set(keysOf([name, main]).map((k) => sound(k).slice(0, 2))), alt = l.filter(Boolean), as = alt.filter((x) => keysOf([x]).some((k) => own.has(sound(k).slice(0, 2))));
    const keys = keysOf([name, main, ...as]);
    return { alt, keys, part: keysOf(alt).filter((k) => !keys.includes(k)) };
  }
  const spain = (j) => addresses(j.t.map((a) => ({ id: a[0], cc: 'es', name: a[1], n: a[2], pop: a[3], lon: a[4], lat: a[5], prov: j.prov[a[0].slice(0, 2)] || '', main: a[7] ? a[6] : '',
    ...others(a[1], a[7] ? a[6] : '', [a[6], ...(a[8] || '').split('|')]) })), j.slug || {});
  // A small place has only its official name: 'el Port de Sagunt' answers to 'Puerto de Sagunto' too, 'Santa Ponça' to 'Santa Ponsa', 'Praia de Panxón' to 'Playa de Panxón'
  const SPANISH = { port: 'puerto', porto: 'puerto', platja: 'playa', platges: 'playas', praia: 'playa', grau: 'grao', sant: 'san', vila: 'villa', vilanova: 'villanueva', vilafranca: 'villafranca', barri: 'barrio', bairro: 'barrio', estacio: 'estacion', colonia: 'colonia', torre: 'torre', illa: 'isla', castell: 'castillo', pont: 'puente', ponte: 'puente', serra: 'sierra', vall: 'valle', els: 'los', les: 'las', os: 'los', as: 'las', dos: 'de los', das: 'de las', do: 'del', da: 'de la', i: 'y', e: 'y', nou: 'nuevo', nova: 'nueva', vell: 'viejo', vella: 'vieja' };
  function inSpanish(name, pairs) {
    const w = name.toLowerCase().replace(/ç/g, 's').replace(/\bd['’]/g, 'de ').replace(/\b[ls]['’]/g, ''), k = flat(w).split(' ').map((x) => pairs[x] || (Object.prototype.hasOwnProperty.call(SPANISH, x) ? SPANISH[x] : x)).join(' ');
    return k === flat(name) ? '' : k;
  }
  const BOTH = /^(0[378]|1[257]|2[57]|3[26]|4[36])/;   // the provinces with Catalan, Valencian or Galician names
  function wordsOf(o) {   // Sagunt/Sagunto: { sagunt: 'sagunto' }; Castelló de la Plana/Castellón de la Plana: { castello: 'castellon' }
    const out = {}, own = o.name.split('/'), l = own.length > 1 ? own : [o.name, o.alt[1] || o.alt[0] || ''], [a, b] = l.map((x) => flat(x || '').split(' '));
    if (b && a.length === b.length) a.forEach((x, n) => { if (x !== b[n] && x.length > 3 && x.slice(0, 1) === b[n].slice(0, 1)) out[x] = b[n]; });
    return out;
  }
  // 'el Port' in Sóller is 'Puerto de Sóller'; 'Grau i Platja' in Gandia, 'Playa de Gandía' and 'Grao de Gandía'
  const SHORE = { port: ['port', 'puerto'], porto: ['porto', 'puerto'], puerto: ['puerto'], platja: ['platja', 'playa'], praia: ['praia', 'playa'], playa: ['playa'], grau: ['grau', 'grao'], grao: ['grao'], estacio: ['estacio', 'estacion'], estacion: ['estacion'] };
  function ofTown(name, o) {
    const w = flat(name).replace(ART, '').split(' ').filter((x) => x !== 'i' && x !== 'y');
    if (!w.every((x) => Object.prototype.hasOwnProperty.call(SHORE, x))) return [];
    return w.flatMap((x) => SHORE[x]).flatMap((x) => [o.name, o.main, ...o.alt].filter(Boolean).flatMap((n) => n.split('/')).map((n) => x + ' de ' + n));
  }
  // a[6]: its district. a[7]: the places inside it that people name and that are no neighbourhood by themselves: «Lavapiés» finds Embajadores
  // a neighbourhood of a big city (code from 910000): «Vilapicina i la Torre Llobeta» is found by each half too, and by its district
  const PARTED = / (?:i|y) |[,\/|-]/, HOOD = /^(?:el |la )?(?:barri|barrio) (?:de |del |de la |de los |de les |d )?/;
  // how Barcelona's are called in Spanish
  const SPOKEN = [['gotic', 'gotico'], ['eixample', 'ensanche'], ['carmel', 'carmelo'], ['sant gervasi', 'san gervasio'], ['sant andreu', 'san andres'], ['sant marti', 'san martin'], ['sant antoni', 'san antonio'], ['poblenou', 'pueblo nuevo'], ['poble sec', 'pueblo seco'],
    ['vila', 'villa'], ['vall d hebron', 'valle de hebron'], ['sarria', 'sarria'], ['marina', 'marina'], ['sant genis', 'san gines'], ['nou barris', 'nueve barrios'], ['ciutat vella', 'ciudad vieja']];
  const spoken = (x) => SPOKEN.reduce((k, [a, b]) => (' ' + k + ' ').replace(' ' + a + ' ', ' ' + b + ' ').trim(), flat(x));
  const halves = (a) => { const l = [a[1], ...(PARTED.test(a[1]) ? a[1].split(PARTED).map((x) => x.trim()).filter((x) => x.length > 3) : [])]; return keysOf([...l.slice(1), ...l.map(spoken), flat(a[1]).replace(HOOD, ''), spoken(a[1]).replace(HOOD, '')]); };
  function hamlets(j, l) {
    const by = new Map(l.map((t) => [t.id, t])), out = [];
    for (const ine of Object.keys(j)) {
      const o = by.get(ine), of = o ? j[ine] : [], pairs = o && BOTH.test(ine) ? wordsOf(o) : null;
      for (const a of of) out.push({ id: ine + '-' + a[0], cc: 'es', name: a[1], n: a[2], pop: a[3], lon: a[4], lat: a[5], prov: o.prov, of: ine, ofName: o.name, slug: o.slug, main: '', alt: [], keys: keysOf([a[1], pairs && inSpanish(a[1], pairs), ...ofTown(a[1], o)]), part: a[0] >= '910000' ? halves(a) : [], ...(a[0] >= '910000' ? { hood: true, district: a[6] || '', zone: a[6] ? keysOf([a[6], ...a[6].split(PARTED).filter((x) => x.length > 3), spoken(a[6])]) : [], holds: a[7] || [], held: keysOf([...(a[7] || []), ...(a[7] || []).map(spoken)]), big: a[2] * 12 } : null) });
    }
    return out;
  }
  // the towns of another country: [id, name, region, lat, lon, houses that can be lit, houses, radius, people, other names]. Without a house there is nothing to light
  // same: { id: [the id to open, its name, its region] }, a second name of a town that is in the list
  function abroad(j, cc) {
    const two = {};
    for (const v of Object.values(j.same || {})) if (Array.isArray(v) && v[1]) two[v[0]] = [...(two[v[0]] || []), v[1]];
    return j.t.filter((a) => a[5] > 0).map((a) => ({ id: a[0], cc, name: a[1], n: a[5], pop: a[8] || 0, lon: a[4], lat: a[3], prov: a[2] || '', main: '', slug: '', ...others(a[1], '', [...(a[9] || '').split('|'), ...(two[a[0]] || [])]) }));
  }

  // ---------------- the same letters ----------------
  function how(x, k) {
    if (x === k) return 0;
    if (x.startsWith(k)) return x[k.length] === ' ' ? 1 : 2;
    if (!x.includes(k)) return 9;
    if ((' ' + x).includes(' ' + k)) return 3;
    return k.length > 3 ? 5 : 9;
  }
  // [rank, how good it is, place]: a large place goes before the many small ones called the same
  function row(t, r) { return [r, r < 4 ? r - Math.min(2.3, Math.log10(1 + (t.big || t.pop || 0)) * 0.46) : r, t]; }
  function same(l, k) {
    const out = [];
    for (const t of l) {
      let r = 9;
      for (const x of t.keys) r = Math.min(r, how(x, k));
      let p = 9;
      for (const x of t.part) p = Math.min(p, how(x, k));
      if (t.held && p > 0 && r > 0) for (const x of t.held) { const h = how(x, k); if (h < 2 && h - 0.4 < p) p = h - 0.4; }
      if (t.zone && p > 1 && r > 1) for (const x of t.zone) if (x === k) p = 1.6 - Math.min(0.5, t.big / 1e5);
      if (p < r) out.push([p + 0.3, p + 0.3, t]); else if (r < 9) out.push(row(t, r + (t.of ? 0.5 : 0)));
    }
    return out;
  }

  // ---------------- the same sound, or a letter or two wrong ----------------
  const sound = (k) => k.replace(/ /g, '').replace(/^sant(?=[bcdfgjlmnpqrv])/, 'san').replace(/tx|ch/g, '%').replace(/tz/g, 's').replace(/h/g, '').replace(/ll/g, 'y').replace(/[vw]/g, 'b').replace(/qu(?=[ei])|k|c(?![ei])/g, 'k')
    .replace(/[zc]/g, 's').replace(/gu(?=[ei])/g, 'g').replace(/g(?=[ei])/g, 'j').replace(/n(?=[pb])/g, 'm').replace(/y$/, 'i').replace(/(.)\1/g, '$1');
  let two = new Uint8Array(128), one = new Uint8Array(128), now = new Uint8Array(128);
  // how many letters are different; two that changed places count one. Over `max` it is 99
  function far(a0, b0, max) {
    const a = a0.slice(0, 120), b = b0.slice(0, 120), m = b.length;
    if (Math.abs(a.length - m) > max) return 99;
    for (let j = 0; j <= m; j++) one[j] = j;
    for (let i = 1; i <= a.length; i++) {
      let low = i;
      now[0] = i;
      for (let j = 1; j <= m; j++) {
        let v = Math.min(one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), one[j] + 1, now[j - 1] + 1);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, two[j - 2] + 1);
        now[j] = v; low = Math.min(low, v);
      }
      if (low > max) return 99;
      [two, one, now] = [one, now, two];
    }
    return one[m] > max ? 99 : one[m];
  }
  // which letters a name has: most of them are put aside by this alone
  function letters(w) {
    let m = 0;
    for (const x of w) m |= 1 << (x.codePointAt(0) % 31);
    return m;
  }
  function bits(m) {
    let n = 0;
    for (let x = m; x; x &= x - 1) n++;
    return n;
  }
  // without the little words, that people leave out: villafranca bierzo, san vicente barquera
  const bare = (k) => k.replace(/ (?:de|del|la|el|los|las|do|da|dos|das|y|i|e|en|d|sa)(?= )/g, '').replace(/ /g, '');
  const KEPT = new WeakMap();
  function heard(t) {
    if (!KEPT.has(t)) KEPT.set(t, [...t.keys, ...t.part].map((x) => { const w = x.replace(/ /g, ''); return [sound(x), w, letters(w), bare(x)]; }));
    return KEPT.get(t);
  }
  function wrong(c, x, max) {
    const d = far(c, x, max), begin = c.length > 5 && x.length > c.length ? far(c, x.slice(0, c.length), max) : 99;
    return Math.min(1 + d, 1.6 + begin);
  }
  // they wrote more than the list has: Zahara de la Sierra, for Zahara
  const longer = (k, c, x, t) => x.length > 3 && !t.of && c.startsWith(x) && k.startsWith(x.slice(0, 4)) && t.keys.some((y) => k.startsWith(y + ' '));
  // how unlike the written name `w` { k, c, s, has, max } one name [sound, letters together, which letters] of a place is
  function unlike(w, [y, x, m, b], t) {
    if (y === w.s) return 0;
    let r = longer(w.k, w.c, x, t) ? 2.5 : 9;
    if (w.s.length > 3 && y.startsWith(w.s)) r = 1;
    if (w.max && r > 1 && w.b.length > 7 && (b !== x || w.b !== w.c) && Math.abs(b.length - w.b.length) <= w.max) r = Math.min(r, 1.1 + far(w.b, b, w.max));
    if (w.max && r > 1 && x.length >= w.c.length - w.max && bits(w.has & ~m) <= w.max) r = Math.min(r, wrong(w.c, x, w.max));
    return r;
  }
  function alike(l, k0) {
    const k = k0.replace(ART, ''), c = k.replace(/ /g, ''), w = { k, c, s: sound(k), b: bare(k), has: letters(c), max: [5, 9].filter((n) => c.length >= n).length }, out = [];
    for (const t of l) {
      let r = 9; for (const x of heard(t)) r = Math.min(r, unlike(w, x, t));
      if (r < 9) out.push([r, r + (t.of ? 0.5 : 0), t]);
    }
    // one of them is nearly what they wrote: those that only begin like it are noise
    return out.some((r) => r[0] < 2.5) ? out.filter((r) => r[0] < 2.5) : out;
  }
  // nothing is like it: the three most alike, never an empty answer
  function nearest(l, k0) {
    const c = k0.replace(ART, '').replace(/ /g, ''), has = letters(c), out = [];
    let worst = 0.75;
    for (const t of l) {
      let r = 9;
      for (const [, x, m] of heard(t)) {
        const n = Math.max(c.length, x.length), max = Math.floor(worst * n);
        if (bits(has & ~m) <= max) r = Math.min(r, far(c, x, max) / n);
      }
      if (r <= worst) { out.push([9, r, t]); if (out.length > 60) { out.sort(best); out.length = 3; worst = out[2][1]; } }
    }
    return out.sort(best).slice(0, 3);
  }

  // ---------------- what was written ----------------
  const best = (a, b) => a[1] - b[1] || (b[2].big || b[2].pop || 0) - (a[2].big || a[2].pop || 0);
  const long = (k) => { const w = k.split(' '); return w.map((x, i) => ((i < w.length - 1 && SHORT.get(x)) || x)).join(' '); };
  // -> [name, where]: 'Rozas, Las' 'Coruña (A)' are one name; 'Villanueva, Badajoz' and 'Villanueva (Badajoz)' are a name and a place
  function read(q0) {
    const q = String(q0).slice(0, 90).replace(/(^|\s)(?:st|s)\.\s?(?=\S)/gi, '$1San '), at = q.search(/[,(]/), a = flat(at < 0 ? q : q.slice(0, at)), b = at < 0 ? '' : flat(q.slice(at));
    if (!a) return [b, ''];
    return [long(a), ART.test(b + ' ') && !b.includes(' ') ? '' : b];
  }
  const inside = (t, where) => (' ' + flat(t.prov + ' ' + (t.ofName || ''))).includes(' ' + where);
  const landOf = (w) => Object.keys(LAND).find((cc) => LAND[cc].includes(w)) || '';
  const good = (rows) => rows.some((r) => r[0] < 4.6);
  // the names that have these letters. 'mostoles madrid': the last words may be the place, when the whole says nothing
  // «las delicias» is the neighbourhood that its city calls Delicias
  function equal(l, k0) { const k = CAST[k0] || k0, rows = same(l, k); if (ART.test(k)) for (const r of same(l.filter((t) => t.hood), k.replace(ART, ''))) if (r[0] < 1 && !rows.some((x) => x[2] === r[2])) rows.push(r); return rows; }
  function exact(l, k, where) {
    if (where) return equal(l.filter((t) => inside(t, where)), k);
    let rows = equal(l, k);
    const w = k.split(' ');
    for (let i = w.length - 1; i > 0 && !good(rows); i--) {
      const head = w.slice(0, i).join(' '), tail = w.slice(i).join(' ');
      if (tail.length > 2 && !ART.test(tail + ' ')) { const some = equal(l, head).filter((r) => r[0] < 4.6 && inside(r[2], tail)); if (some.length) rows = some; }
    }
    return rows;
  }
  // like it: where they say, then the councils; the villages too when no council sounds the same («puerto pollensa» is the port of Pollença, not El Puerto de Santa María)
  function close(here, l, small, k) {
    const a = alike(here, k); if (a.length) return a;
    const b = alike(l, k); if (b.some((r) => r[0] < 1)) return b;
    const all = [...b, ...alike(small, k)]; return all.some((r) => r[0] < 2.5) ? all.filter((r) => r[0] < 2.5) : all;
  }
  // «yo soy de Turrillas», «mi pueblo es Cox»: only when the whole is no name
  const LEAD = /^(?:hola )?(?:(?:yo |nosotros )?(?:soy|somos|vivo|naci) (?:de|del|en) |(?:mi|el|nuestro) pueblo (?:es|se llama) |(?:el mio|el nuestro) es |pueblo (?:de )?|(?:el )?(?:barrio|barri|distrito|districte) (?:de |del |d )?|ayuntamiento de |enciende |encender )(?=...)/;
  // l: councils or towns, small: villages (may be empty) -> the places, the best first
  function search(l, small, text) {
    const [k, w] = read(text), where = landOf(w) ? '' : w;
    if (!k) return [];
    const all = k.length > 2 ? [...l, ...small] : l;
    let rows = exact(all, k, where);
    if (!good(rows) && /\S\/\S/.test(text)) return search(l, small, text.split('/')[0]);
    if (HOOD.test(k) && small.length) { const r = equal(small.filter((t) => t.hood && (!where || inside(t, where))), k.replace(HOOD, '')).filter((x) => x[0] < 2); if (r.length) return r.sort(best).slice(0, 8).map((x) => x[2]); }
    if (!good(rows) && LEAD.test(k)) { const r = search(l, small, k.replace(LEAD, '')); if (r.length && !r[0].near) return r; }
    if (!good(rows) && where) rows = exact(all, k, '');              // the place they say is not where the list has it
    if (!good(rows) && k.length > 3) {
      const here = where ? all.filter((t) => inside(t, where)) : [], some = close(here, l, small, k);
      rows = [...some, ...rows.map((r) => [r[0] + 5, r[1] + 5, r[2]])];
      if (!rows.length) return nearest(l, k).map((r) => ({ ...r[2], near: true }));
    }
    // only villages have that name: a council that sounds the same is offered too (yanes, Llanes)
    if (k.length > 3 && !where && !rows.some((r) => !r[2].of && r[0] < 0.3)) { const s = sound(k); rows.push(...l.filter((t) => heard(t).some((x) => x[0] === s) && !rows.some((r) => r[2] === t)).map((t) => [0.6, 0, t])); }
    return rows.sort(best).slice(0, 8).map((r) => r[2]);
  }

  const under = (...l) => l.filter((x, i) => x && l.indexOf(x) === i).join(', '), clean = (x) => x.charAt(0).toUpperCase() + x.slice(1).replace(/\|/g, '/');
  function said(t, text) {
    const k = read(text)[0], has = (x) => (' ' + flat(x)).includes(' ' + k);
    if (t.of) return [clean(t.name), under(t.district, t.ofName, t.prov)];
    const other = t.near || has(t.name) ? '' : [t.main, ...t.alt].find((x) => x && has(x));
    return other ? [clean(other), under(clean(t.name), t.prov)] : [clean(t.name), t.prov];
  }

  function book(json) {
    const kept = new Map();
    // asked for once; after a failure, again
    function once(name, make) {
      if (!kept.has(name)) { const p = make(); kept.set(name, p); p.catch(() => { kept.delete(name); }); }
      return kept.get(name);
    }
    async function read1(cc) { const j = await json(cc === 'es' ? 'index.json' : cc + '.json'); return cc === 'es' ? spain(j) : abroad(j, cc); }
    async function read2() { const [j, l] = await Promise.all([json('villages.json'), list()]); return hamlets(j, l); }
    const list = (cc) => once(cc || 'es', () => read1(cc || 'es')), villages = () => once('villages', read2);
    let ready = false, warm = null;
    // how each village sounds is worked out in small pieces: done at once, it stops the letters of who is typing
    const heat = (small) => warm || (warm = (async () => {
      for (let i = 0; i < small.length;) { const end = Date.now() + 8; while (i < small.length && Date.now() < end) heard(small[i++]); await new Promise((ok) => setTimeout(ok)); }
    })());
    async function find(text, o) {
      const cc = (o && o.cc) || 'es', l = await list(cc), more = cc === 'es' && read(text)[0].length > 2;
      if (more && o && o.first && !ready) { const r = search(l, [], text); if (r.length && !r[0].near) o.first(r); }
      const small = more ? await villages().catch(() => []) : [];
      ready = ready || small.length > 0;
      if (small.length) { const all = heat(small), [k, w] = read(text); if (!good(exact([...l, ...small], k, landOf(w) ? '' : w))) await all; }
      return search(l, small, text);
    }
    return { list, villages, find };
  }

  const bareOf = (k) => k.replace(LEAD, '');       // «mi pueblo es cox» -> «cox»
  // «Lavapiés», when that is what they wrote and the place is Embajadores
  const holding = (t, text) => { const k = bareOf(read(text)[0]); return k.length > 2 && !t.keys.some((x) => how(x, k) < 9) && (t.holds || []).find((x) => keysOf([x, spoken(x)]).some((y) => how(y, k) < 2)) || ''; };
  const API = { book, bareOf, holding, said, search, spain, hamlets, abroad, keysOf, flat, slug, landOf, read };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.TownNames = API;
})(typeof window !== 'undefined' ? window : globalThis);
