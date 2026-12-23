// The page around the film: find a town, watch, find your own house, send it. The film itself is film.js; the video and the picture card are share.js
(function () {
  'use strict';
  const $ = id => document.getElementById(id), D = document, B = D.body, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const Q = new URLSearchParams(location.search), EN = (Q.get('lang') || (/^(es|ca|gl|eu|ast|an|oc)\b/i.test(navigator.language || 'es') ? 'es' : 'en')) === 'en';
  const base = D.querySelector('base') || D.head.insertBefore(D.createElement('base'), D.head.firstChild), ROOT = new URL(base.getAttribute('href') || '.', location.href).href; base.href = ROOT; D.documentElement.lang = EN ? 'en' : 'es';
  const num = n => Math.round(n).toLocaleString(EN ? 'en-GB' : 'es-ES', { useGrouping: 'always' });
  const HOME = 'https://cesio.es/pueblos/';   // the public address written in what people send

  // ---------- every line, Spanish and English
  const W = {
    h1: ['Mira crecer tu pueblo, casa a casa', 'Watch a Spanish town grow, house by house'],
    lead: ['Cada edificio aparece en el año en que se construyó.', 'Every building appears in the year it was built.'],
    ph: ['Tu pueblo o ciudad', 'Any town in Spain'], ex: ['Por ejemplo', 'For example'],
    none: ['No encontramos ese nombre. Prueba con el del ayuntamiento.', 'We cannot find that name. Try the name of its town council.'],
    listErr: ['No se ha podido cargar la lista de pueblos. Comprueba la conexión y vuelve a escribir.', 'The list of towns did not load. Check your connection and type again.'],
    of: ['pertenece a', 'part of'], back: ['Buscar otro pueblo', 'Find another town'], close: ['Cerrar', 'Close'],
    sndOn: ['Activar el sonido', 'Turn sound on'], sndOff: ['Quitar el sonido', 'Turn sound off'], play: ['Ver desde el principio', 'Watch from the start'], pause: ['Parar', 'Pause'], go: ['Seguir', 'Continue'], when: ['Año', 'Year'],
    mine: ['Buscar mi casa', 'Find my house'], send: ['Enviar', 'Send'],
    credit: ['Datos: Catastro · Mapas y fotos: IGN · Alturas aproximadas', 'Data: Catastro · Maps and photos: IGN · Heights are estimates'],
    about: ['Datos y fuentes', 'Facts and sources'],
    n0: ['Cargando los edificios', 'Loading the buildings'], bandsT: ['Edificios que hoy siguen en pie, según cuándo se construyeron', 'Buildings standing today, by when they were built'], before: ['antes de 1950', 'before 1950'],
    count: ['{a} de los {b} edificios que siguen en pie', '{a} of the {b} buildings still standing'],
    countAll: ['{a} edificios siguen en pie', '{a} buildings are standing'],
    countZ: ['{a} de los {b} edificios en pie de esta zona', '{a} of the {b} buildings standing in this area'], countZAll: ['{a} edificios en pie en esta zona', '{a} buildings standing in this area'],
    drawn: ['En el suelo: mapa dibujado a mano, de entre 1915 y 1960', 'On the ground: hand-drawn map, made between 1915 and 1960'], map: ['En el suelo: primer mapa impreso del IGN', 'On the ground: first printed map'], y1956: ['En el suelo: foto aérea de 1956-1957', 'On the ground: aerial photo of 1956-57'], today: ['En el suelo: foto aérea actual', 'On the ground: aerial photo of today'],
    err: ['No se han podido cargar los edificios de {a}. Comprueba la conexión.', 'The buildings of {a} did not load. Check your connection.'], again: ['Volver a intentarlo', 'Try again'], other: ['Buscar otro pueblo', 'Find another town'],
    gl: ['Este navegador no puede dibujar en 3D. Prueba con Chrome o Safari actualizados.', 'This browser cannot draw in 3D. Try an up-to-date Chrome or Safari.'],
    built: ['Construido en {a}', 'Built in {a}'], around: ['Construido hacia {a}', 'Built around {a}'], old: ['Construido en 1900 o antes', 'Built in 1900 or earlier'], itIs: ['Esta casa es de {a}', 'This house is from {a}'], itIsAround: ['Esta casa es de hacia {a}', 'This house is from around {a}'], itIsOld: ['Esta casa es de 1900 o antes', 'This house is from 1900 or earlier'], noYear: ['El Catastro no dice su año', 'The land registry has no year for it'],
    roundNote: ['El Catastro suele redondear los años acabados en 0.', 'The registry often rounds to years ending in 0.'],
    first: ['Está entre los {a} edificios más antiguos de los {b} que ves.', 'It is among the {a} oldest of the {b} buildings you see.'],
    then: ['Cuando se construyó ya estaban {a} de los {b} edificios que ves.', 'When it was built, {a} of the {b} buildings you see were already here.'],
    same: ['Ese año se construyeron {a}.', '{a} were built that year.'], sameOne: ['Es el único de ese año.', 'It is the only one from that year.'],
    pop: ['En {y} vivían {a} personas en {t}.', '{a} people lived in {t} in {y}.'],
    floors: ['{a} plantas', '{a} floors'], ruin: ['consta como ruina', 'listed as a ruin'],
    homes: ['{a} viviendas', '{a} homes'], seeYear: ['Ver el pueblo en {a}', 'See the town in {a}'], sendHouse: ['Enviar esta casa', 'Send this house'], sent: ['Te han enviado esta casa', 'Someone sent you this house'],
    fTitle: ['Buscar mi casa', 'Find my house'], fPh: ['Calle y número', 'Street and number'], fLoad: ['Cargando las calles…', 'Loading the streets…'], fNote: ['Lo que escribes y tu posición no salen de este teléfono.', 'What you type and your position never leave this phone.'],
    fNone: ['Esa calle no está en la parte que se ve del municipio.', 'That street is not in the part of the municipality shown.'], fErr: ['La lista de calles no se ha podido cargar. Puedes tocar tu casa en el mapa.', 'The list of streets did not load. You can tap your house on the map.'], fHow: ['Escribe tu calle, por ejemplo «{a}».', 'Type your street, for example “{a}”.'],
    fNums: ['¿Qué número?', 'Which number?'], fGps: ['Estoy en casa: usar mi posición', 'I am at home: use my position'], fTap: ['Tocarla en el mapa', 'Tap it on the map'], fTapHint: ['Toca un edificio para ver su año', 'Tap a building to see its year'],
    gpsNo: ['El teléfono no ha dado tu posición. Escribe la calle o toca la casa en el mapa.', 'The phone gave no position. Type the street or tap the house.'], gpsWait: ['Buscando tu posición…', 'Finding your position…'], gpsFar: ['Estás a {a} km de aquí. Escribe la calle.', 'You are {a} km from here. Type the street.'], gpsOut: ['Estás fuera de la parte que se ve. Escribe la calle.', 'You are outside the part shown. Type the street.'], gpsRough: ['Tu posición puede fallar {a} metros. Si no es esta casa, toca la tuya.', 'Your position may be {a} metres off. If this is not your house, tap yours.'],
    near: ['El edificio más cercano a {a}. Si no es, toca el tuyo.', 'The building closest to {a}. If it is not yours, tap yours.'],
    sTitle: ['Enviar {a}', 'Send {a}'], sHouse: ['Con mi casa señalada', 'With my house marked'], sHouseNote: ['Quien lo reciba verá dónde está la casa.', 'Whoever receives it will see where the house is.'], sVideo: ['Hacer el vídeo', 'Make the video'], sCard: ['Hacer una imagen', 'Make a picture'], sLink: ['Enviar solo el enlace', 'Send only the link'],
    sVideoNote: ['Dura {a} segundos. Se hace en tu teléfono; no cierres esta página mientras tanto.', 'It lasts {a} seconds. It is made on your phone; keep this page open.'], making: ['Haciendo el vídeo: {a} %', 'Making the video: {a}%'], left: ['quedan unos {a} segundos', 'about {a} seconds left'], cancel: ['Cancelar', 'Cancel'],
    ready: ['El vídeo está listo', 'The video is ready'], readyP: ['La imagen está lista', 'The picture is ready'], share: ['Enviar', 'Send'], save: ['Guardar', 'Save'], copied: ['Enlace copiado', 'Link copied'], saved: ['Guardado en tus descargas', 'Saved to your downloads'], noVideo: ['Este navegador no puede hacer vídeos. Puedes enviar la imagen o el enlace.', 'This browser cannot make videos. You can send the picture or the link.'], failed: ['El vídeo no ha salido bien. Puedes enviar la imagen o el enlace.', 'The video failed. You can send the picture or the link.'],
    msg: ['Así creció {a}, casa a casa, hasta hoy.', 'How {a} grew, house by house, up to today.'], msgHouse: ['Esta casa de {a} es de {y}. Mira cómo creció el pueblo a su alrededor.', 'This house in {a} is from {y}. See how the town grew around it.'],
    giant: ['Hacer un gigante con esta calle', 'Make a giant out of this street'], giant0: ['Hacer un gigante con casas de {a}', 'Make a giant out of houses in {a}'],
    what: ['Qué estás viendo', 'What you are seeing'],
    w1: ['Solo salen los edificios que siguen en pie. Los que se derribaron no están en los datos.', 'Only buildings still standing appear. Demolished ones are not in the data.'],
    w2: ['El año es el que consta en el Catastro. «1900» suele querer decir «1900 o antes», y muchos años acabados en 0 son aproximados.', 'The year is the one in the land registry. “1900” often means “1900 or earlier”, and many years ending in 0 are rough.'],
    w3: ['La forma de cada edificio y sus plantas son las del Catastro, y se dibujan 3 metros por planta. Donde faltan las plantas, la altura es aproximada. Los colores, los tejados y las ventanas no son los reales.', 'The outline and floors of each building come from the land registry, drawn at 3 metres a floor. Where floors are missing, the height is a guess. Colours, roofs and windows are not the real ones.'],
    priv: ['Privacidad', 'Privacy'], privT: ['Contamos cuántas veces se abre y se envía cada pueblo, sin cookies y sin saber quién eres. La casa que buscas y tu posición no salen de tu teléfono.', 'We count how often each town is opened and sent, without cookies and without knowing who you are. The house you look for and your position never leave your phone.'],
    src: ['Fuentes', 'Sources'], srcT: ['Edificios y años: Dirección General del Catastro y catastros forales, reunidos por IagoFrenandez en GitHub (CC BY 4.0; Gipuzkoa, CC BY-SA). Mapas y fotos aéreas: CC BY 4.0 scne.es, Instituto Geográfico Nacional. Calles: CartoCiudad, CC BY 4.0 scne.es. Relieve: Mapzen, Tilezen y sus fuentes. Habitantes: INE y P. Vall Prat, Historical municipal boundaries of Spain (CC BY 4.0). Iglesias y castillos: © colaboradores de OpenStreetMap.', 'Buildings and years: Dirección General del Catastro and regional registries, gathered by IagoFrenandez on GitHub (CC BY 4.0; Gipuzkoa CC BY-SA). Maps and aerial photos: CC BY 4.0 scne.es, Instituto Geográfico Nacional. Streets: CartoCiudad, CC BY 4.0 scne.es. Relief: Mapzen, Tilezen and their sources. People: INE and P. Vall Prat, Historical municipal boundaries of Spain (CC BY 4.0). Churches and castles: © OpenStreetMap contributors.'],
    tes: ['De los mismos autores', 'From the same makers'], tesT: ['Teselo es un juego gratis para Android. En esta otra página, las casas de una calle se juntan y forman un gigante que anda.', 'Teselo is a free Android game. On this other page the houses of a street join into a giant that walks.'], tesA: ['Ver el gigante', 'See the giant'], tesB: ['Teselo en Google Play', 'Teselo on Google Play'], book: ['Libro: {a}, casa a casa', 'Book: {a}, house by house'], bookP: ['Libro: los pueblos de {a}', 'Book: the towns of {a}'], provs: ['Ver los pueblos por provincias', 'See the towns by province'],
    fewB: ['El Catastro solo tiene {n} edificios en el centro de {a}: muy pocos para la película.', 'The land register has only {n} buildings in the centre of {a}: too few for the film.'], fewV: ['En el mismo municipio hay más edificios en:', 'In the same municipality there are more in:'], fewGo: ['Verla de todos modos', 'Watch it anyway']
  };
  const T = (k, v) => W[k][EN ? 1 : 0].replace(/\{(\w)\}/g, (m, x) => v && v[x] !== undefined ? v[x] : m);
  const USE = { '1_residential': ['Vivienda', 'Housing'], '2_agriculture': ['Edificio agrícola', 'Farm building'], '3_industrial': ['Nave o almacén', 'Industry or storage'], '4_1_office': ['Oficinas', 'Offices'], '4_2_retail': ['Comercio', 'Shop'], '4_3_publicServices': ['Edificio público', 'Public building'], '5_ancillary': ['Anexo', 'Outbuilding'] };
  const PROV = 'Araba/Álava,Albacete,Alicante,Almería,Ávila,Badajoz,Illes Balears,Barcelona,Burgos,Cáceres,Cádiz,Castellón,Ciudad Real,Córdoba,A Coruña,Cuenca,Girona,Granada,Guadalajara,Gipuzkoa,Huelva,Huesca,Jaén,León,Lleida,La Rioja,Lugo,Madrid,Málaga,Murcia,Navarra,Ourense,Asturias,Palencia,Las Palmas,Pontevedra,Salamanca,Santa Cruz de Tenerife,Cantabria,Segovia,Sevilla,Soria,Tarragona,Teruel,Toledo,Valencia,Valladolid,Bizkaia,Zamora,Zaragoza,Ceuta,Melilla'.split(',');
  D.querySelectorAll('[data-t]').forEach(e => { e.textContent = T(e.dataset.t); }); D.querySelectorAll('[data-l]').forEach(e => e.setAttribute('aria-label', T(e.dataset.l)));
  $('q').placeholder = T('ph'); $('q').setAttribute('aria-label', T('ph')); $('when').setAttribute('aria-label', T('when')); if (EN) { D.title = T('h1'); }
  const el = (tag, props, ...kids) => { const e = Object.assign(D.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; };

  // ---------- the towns, and a search that forgives spelling
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  // letters that sound the same in Spain are the same letter here: b/v, c/k/qu, c/z/s, g/j/x, ll/y, silent h, doubled letters
  const sound = s => plain(s).replace(/tx|tz/g, 'ch').replace(/ch/g, '1').replace(/ny/g, 'n').replace(/qu(?=[ei])/g, 'k').replace(/gu(?=[ei])/g, 'g').replace(/g(?=[ei])/g, 'j').replace(/c(?=[ei])/g, 's').replace(/ll/g, 'y').replace(/ph/g, 'f').replace(/[ck]/g, 'k').replace(/z/g, 's').replace(/v/g, 'b').replace(/x/g, 'j').replace(/h/g, '').replace(/(.)\1+/g, '$1');
  const OTHER = { '08298': 'Vich', 17079: 'Gerona', 25120: 'Lérida', 15030: 'La Coruña', 32054: 'Orense', '07026': 'Ibiza', '07032': 'Mahón', '07015': 'Ciudadela', 20069: 'San Sebastián', '01059': 'Vitoria', 31201: 'Pamplona', 48020: 'Bilbo', 20036: 'Fuenterrabía', 20067: 'Rentería', 36051: 'Sangenjo', 36060: 'Villagarcía de Arosa', 46250: 'València', '07040': 'Palma de Mallorca', 25203: 'Seo de Urgel', 15078: 'Santiago', 38038: 'Tenerife', 35016: 'Gran Canaria' };
  const ART = /^(el|la|los|las|els|les|l|a|o|as|os|es|sa|ses|en|na) /;
  let towns = null, all = null, bySlug = null, byId = null, asked = 0;
  const slugOf = s => plain(s).replace(/ /g, '-');
  function ready(t) {   // the ways a place can be written
    t.name = t.name.charAt(0).toUpperCase() + t.name.slice(1);
    if (t.id.includes('-')) { t.of = t.of || t.id.slice(0, 5); } t.prov = PROV[Number(t.id.slice(0, 2)) - 1] || t.prov || '';
    const names = [t.name, ...t.name.split('/'), ...(t.alt || []), OTHER[t.id]].filter(Boolean).map(plain); for (const n of [...names]) { if (ART.test(n)) { names.push(n.replace(ART, '')); } }
    t.ways = [...new Set(names)]; t.snd = [...new Set(names.map(sound))]; t.big = Math.min(1.1, Math.log10(1 + (t.pop || t.n || 0)) * .2) - (t.of ? .6 : 0); byId.set(t.id, t);
  }
  async function load() {
    if (towns) { return towns; }
    const l = (await TownData.list()).filter(t => !(t.id.slice(0, 2) > '52')), seen = new Map(); byId = new Map(); l.forEach(ready);
    for (const t of l) { if (!t.of) { const s = slugOf(t.name); seen.set(s, (seen.get(s) || 0) + 1); } }
    bySlug = new Map(); for (const t of l) { if (!t.of) { const s = slugOf(t.name); t.slug = seen.get(s) > 1 ? s + '-' + slugOf(t.prov) : s; bySlug.set(t.slug, t); } }
    return (towns = l);
  }
  async function loadAll() {   // the 20,000 villages that belong to another council come in a second file
    await load(); if (!all && TownData.villages) { const v = await TownData.villages(); v.forEach(ready); all = towns.concat(v); } return all || towns;
  }
  function off(a, b, max) {   // how many letters must change for a to be the start of b (a swap counts one)
    let p2 = null, p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) { const r = [i]; let low = i; for (let j = 1; j <= b.length; j++) { let v = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (p2 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) { v = Math.min(v, p2[j - 2] + 1); } r.push(v); low = Math.min(low, v); } if (low > max) { return 99; } p2 = p; p = r; }
    return Math.min(...p) + (p[b.length] <= max ? 0 : .3);
  }
  function search(q) {
    const parts = q.split(/[,(]/), only = parts.length > 1 ? plain(parts[1]) : '', k = plain(only ? parts[0] : q), s = sound(only ? parts[0] : q); if (!k) { return []; }
    const L = (k.length > 2 && all || towns).filter(t => !only || plain(t.prov).startsWith(only) || t.of && byId.get(t.of).ways[0].startsWith(only)), out = [], max = s.length < 4 ? 0 : s.length < 8 ? 1 : 2;
    for (const t of L) {
      let r = 99; for (const n of t.ways) { r = Math.min(r, n === k ? 0 : n.startsWith(k + ' ') ? 1 : n.startsWith(k) ? 1.2 : n.includes(' ' + k) ? 2.2 : 99); }
      if (r > 2) { for (const n of t.snd) { r = Math.min(r, n === s ? 1.1 : n.startsWith(s) ? 1.8 : n.includes(' ' + s) ? 2.6 : 99); } } if (r < 50) { out.push([r - t.big, t]); }
    }
    if (max && !out.some(r => r[0] < 1.9)) { const had = new Set(out.map(r => r[1])); for (const t of L) { if (had.has(t)) { continue; } let d = 99; for (const n of t.snd) { if (n[0] === s[0] || n[1] === s[0] || n[0] === s[1]) { d = Math.min(d, off(s, n, max)); } } if (d < 50) { out.push([3 + d - t.big, t]); } } }
    out.sort((a, b) => a[0] - b[0]); return out.slice(0, 7).map(r => r[1]);
  }
  const where = t => t.of && byId.get(t.of) ? `${T('of')} ${byId.get(t.of).name}, ${t.prov}` : t.prov;
  async function hits() {
    const q = $('q').value, n = ++asked; try { await load(); if (plain(q).length > 2) { await loadAll().catch(() => null); } } catch (e) { $('hits').replaceChildren(el('p', { className: 'none', textContent: T('listErr') })); return; } if (n !== asked) { return; }
    if (!q.trim()) { const f = ['03031', '44049', '13082'].map(i => byId.get(i)).filter(Boolean); $('hits').replaceChildren(el('div', { className: 'chips' }, ...f.map(t => el('button', { textContent: t.name, onclick: () => open(t) })))); return; }
    const h = search(q); $('hits').replaceChildren(...(h.length ? h.map(t => el('button', { className: 'hit', onclick: () => open(t) }, el('b', { textContent: t.name }), el('span', { textContent: where(t) }))) : [el('p', { className: 'none', textContent: T('none') })]));
  }
  $('q').oninput = hits; $('q').onfocus = () => { B.dataset.typing = 1; loadAll().catch(() => null); };
  $('q').onblur = () => { setTimeout(() => { if (D.activeElement !== $('q') && !$('q').value) { delete B.dataset.typing; } }, 150); };
  $('q').onkeydown = e => { if (e.key === 'Enter') { const b = $('hits').querySelector('button.hit'); if (b) { b.click(); } } };

  // how often each town is opened, seen and sent: a count for the town, never the house, the position or the person
  function tell(ev) { if (location.hostname !== 'cesio.es') { return; } try { navigator.sendBeacon('https://gamekit-api.onrender.com/v1/city/web', new Blob([JSON.stringify({ ev, city: 'pueblos', block: town ? Number(town.id.slice(0, 5)) : -1 })], { type: 'text/plain' })); } catch (e) { /* no matter */ } }

  // ---------- one town
  let film = null, town = null, house = null, facts = null, st = null, turn = 0, given = false, hist = null, streets = null, lastTick = -1;
  const say = s => { B.dataset.s = s; };
  const tail = t => { const q = [t.of ? 'pueblo=' + t.id.split('-')[1] : '', EN ? 'lang=en' : ''].filter(Boolean).join('&'); return q ? '?' + q : ''; };
  const link = h => HOME + town.slug + '/' + tail(town) + (h ? '#casa=' + h.ref : '');
  const place = t => t.of && byId.get(t.of) ? t.name + ' (' + byId.get(t.of).name + ')' : t.name;
  async function open(t, ref, stay, anyway) {
    const me = ++turn; if (film) { film.close(); film = null; } $('q').blur(); shut(); drop(); town = t; house = null; facts = null; streets = null; lastTick = -1; given = !!ref; delete B.dataset.snd;
    const main = t.of && byId.get(t.of) || t; if (t.of) { t.slug = main.slug; }
    if (!stay) { history.pushState({ town: t.id }, '', local(t)); } D.title = t.name + ' · ' + T('h1');
    $('waitbox').querySelector('b').textContent = t.name; $('waitbox').querySelector('span').textContent = where(t); $('waitbox').querySelector('em').replaceChildren(T('n0')); bands(main.bands); bar(.03); say('wait');
    $('name').firstChild.textContent = t.name; $('name').lastChild.replaceChildren((t.of ? main.name : t.prov) + ' · ', el('u', { textContent: T('about') }));
    if (!window.Film || !hasGL()) { fail(T('gl')); return; }
    if (TownData.facts) { TownData.facts(t.id).then(f => { if (me === turn) { facts = Object.assign(facts || {}, f); const y = f && f.years; if (y && y[0] && B.dataset.s === 'wait') { const v = new Array(8).fill(0); y[0].forEach((a, i) => { v[Math.max(0, Math.min(7, Math.floor(a / 10) - 194))] += y[1][i]; }); bands(v); } } }).catch(() => null); }
    if (!local(t).includes('?p=')) { fetch(ROOT + main.slug + '/').then(x => x.ok ? x.text() : '').then(h => { const a = h && new DOMParser().parseFromString(h, 'text/html').querySelector('article.about'); if (a && me === turn) { facts = Object.assign(JSON.parse(a.querySelector('script').textContent), facts || {}); D.querySelectorAll('article.about').forEach(x => x.remove()); D.body.append(D.importNode(a, true)); } }).catch(() => null); }
    try {
      const f = await Film.open($('c'), t.id, { name: t.name, onProgress: k => { if (me === turn) { bar(k); } }, onTick: s => { if (me === turn) { tick(s); } }, onEnd: () => { if (me === turn) { ended(); } }, onPick: h => { if (me === turn) { show(h); } }, at: t.of ? { lon: t.lon, lat: t.lat } : null });
      if (me !== turn) { f.close(); return; } film = f; if (!anyway && !ref && f.town.count < 25 && await few(t, f.town.count, me)) { return; } if (me !== turn) { return; }
    } catch (e) { console.warn(e); if (me === turn) { fail(T('err', { a: t.name })); } return; }
    if (ref) { house = film.town.list.find(h => h.ref === ref) || null; if (house && film.setEnd) { film.setEnd(house); } }
    $('giant').href = giant(); $('giant').textContent = T('giant0', { a: t.name }); $('giant').onclick = () => tell('install'); const bk = bookOf(t); $('book').hidden = !bk; if (bk) { $('book').href = bk[0]; $('book').textContent = bk[1]; $('book').onclick = () => tell('book'); } say('film'); years(); inset(); film.play(); tell('play'); window.ready = true;
  }
  const local = t => Q.get('p') || /index\.html$/.test(location.pathname) || location.protocol === 'file:' ? ROOT + 'index.html?p=' + t.id + (Q.get('lang') ? '&lang=' + Q.get('lang') : '') : ROOT + (t.slug || byId.get(t.of).slug) + '/' + tail(t);
  function hasGL() { try { return !!D.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
  const bar = k => { $('waitbox').querySelector('u').style.transform = `scaleX(${cl(k, 0, 1)})`; };
  function fail(text) { say('wait'); bar(0); $('waitbox').querySelector('em').replaceChildren(el('p', { textContent: text }), el('button', { className: 'big go', textContent: T('again'), onclick: () => open(town, null, true) }), el('p'), el('button', { className: 'big', textContent: T('other'), onclick: home })); }
  async function few(t, n, me) {   // a handful of houses is no film: say so, and offer the villages of the same municipality that have more
    const V = t.of ? [] : (await loadAll().catch(() => [])).filter(v => v.of === t.id && v.n > 20).sort((a, b) => b.n - a.n).slice(0, 4); if (me !== turn) { return true; } if (n > 14 && !V.length) { return false; }
    bar(0); $('waitbox').querySelector('em').replaceChildren(el('p', { textContent: T('fewB', { a: t.name, n }) }), ...(V.length ? [el('p', { textContent: T('fewV') }), ...V.flatMap(v => [el('button', { className: 'big go', textContent: v.name, onclick: () => open(v) }), el('p')])] : []), el('button', { className: 'big', textContent: T('fewGo'), onclick: () => { film.close(); film = null; open(t, null, true, true); } }), el('p'), el('button', { className: 'big', textContent: T('other'), onclick: home })); return true;
  }
  const bookOf = t => { const B = window.BOOKS || {}, i = t.of || t.id, p = i.slice(0, 2); return B[i] ? [B[i], T('book', { a: t.of ? byId.get(t.of).name : t.name })] : B[p] ? [B[p], T('bookP', { a: t.prov })] : null; };   // the town's own book, or its province's
  function home() { if (film) { film.close(); film = null; } turn++; shut(); drop(); say('home'); delete B.dataset.typing; $('q').value = ''; hits(); D.title = T('h1'); $('loop').play().catch(() => null); }
  $('back').onclick = () => { history.pushState({}, '', Q.get('p') || /index\.html$/.test(location.pathname) ? ROOT + 'index.html' : ROOT); home(); };
  window.addEventListener('popstate', e => { if (!$('sheet').hidden) { shut(); } const i = e.state && e.state.town; load().then(() => { const t = i && byId.get(i) || bySlug.get(location.pathname.replace(ROOT.replace(location.origin, ''), '').replace(/\/.*/, '')); if (t) { if (t !== town || !film) { open(t, null, true); } } else { home(); } }); });

  const partly = () => !!(facts && town && !town.of && facts.n && film.town.count < facts.n * .97);   // the film shows the middle of a large municipality: its number is never given as that of the whole town
  const countLine = n => !n ? '' : n >= film.town.count ? T(partly() ? 'countZAll' : 'countAll', { a: num(n) }) : T(partly() ? 'countZ' : 'count', { a: num(n), b: num(film.town.count) });
  function tick(s) {
    if (!film) { return; }
    st = s; const y = Math.floor(s.year); if (y !== lastTick) { lastTick = y; $('year').textContent = Math.min(2026, y); $('when').setAttribute('aria-valuetext', y); }
    const c = countLine(s.count); if ($('count').textContent !== c) { $('count').textContent = c; }
    const p = s.playing ? 'play' : s.phase === 'film' && !s.ended ? 'pause' : 'end'; if (B.dataset.p !== p) { B.dataset.p = p; $('play').setAttribute('aria-label', T(p === 'play' ? 'pause' : p === 'pause' ? 'go' : 'play')); inset(); }
    const dk = s.dark > .45 ? '1' : ''; if ((B.dataset.dark || '') !== dk) { if (dk) { B.dataset.dark = 1; } else { delete B.dataset.dark; } }
    const g = layer(s); if ($('ground').dataset.k !== g) { $('ground').dataset.k = g; $('ground').textContent = g ? T(g) : ''; }
    if (Math.abs(Number($('when').value) - s.year) > .04) { $('when').value = s.year; } bars();
  }
  function layer(s) { const h = film && film.town.has || {}; if (s.layer !== undefined) { return s.layer || ''; } const y = s.year; return y > 1995 ? 'today' : y > 1955 ? (h.y56 ? 'y1956' : h.map ? 'map' : '') : y > 1919 ? (h.map ? 'map' : h.drawn ? 'drawn' : '') : h.drawn ? 'drawn' : h.map ? 'map' : ''; }
  function ended() { tell('win'); B.dataset.p = 'end'; if (house && !B.dataset.card) { if (!film.setEnd) { film.goTo(house, { fly: true }); } show(house); } inset(); }
  function inset() { if (film && film.setInset) { requestAnimationFrame(() => { if (!film) { return; } const wide = innerWidth > innerHeight, r = $('bottom').getBoundingClientRect(); film.setInset(wide ? 0 : $(B.dataset.card ? 'year' : 'count').getBoundingClientRect().bottom, wide ? 0 : Math.max(0, innerHeight - (B.dataset.p === 'play' ? $('line').getBoundingClientRect().top : r.top)), wide ? $('top').getBoundingClientRect().right : 0); }); } }
  $('play').onclick = () => { if (!film) { return; } drop(); if (B.dataset.p === 'play') { film.pause(); } else if (B.dataset.p === 'pause') { film.resume(); } else { film.play(); } };
  $('when').oninput = () => { if (film) { film.setYear(Number($('when').value)); } };
  $('snd').onclick = () => { if (!film || !film.sound) { return; } const on = !B.dataset.snd; film.sound(on); if (on) { B.dataset.snd = 1; } else { delete B.dataset.snd; } sndName(); };
  const sndName = () => $('snd').setAttribute('aria-label', T(B.dataset.snd ? 'sndOff' : 'sndOn')); sndName();
  addEventListener('resize', () => { hist = null; years(); inset(); });
  D.addEventListener('visibilitychange', () => { if (D.hidden && film && B.dataset.p === 'play' && !Share.busy) { film.pause(); } });

  // the bar of years: how many of today's buildings are from each year
  function years() {
    if (!film) { return; } const n = new Array(127).fill(0); for (const b of film.town.list) { if (b.year > 1900 && b.year < 2027) { n[b.year - 1900]++; } } const top = Math.sqrt(Math.max(1, ...n)); hist = { v: n.map(x => x ? .12 + .88 * Math.sqrt(x) / top : 0), at: -1 }; bars();
  }
  function bars() {
    if (!hist || !st) { return; } const c = $('hist'), r = Math.min(3, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w) { return; } const x1 = (st.year - 1900) / 127 * w; if (Math.abs(x1 - hist.at) < .4) { return; } hist.at = x1;
    if (c.width !== Math.round(w * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const H = h - 15, s = w / 127;
    for (let i = 0; i < 127; i++) { const k = Math.max(1.5, hist.v[i] * (H - 2)); g.fillStyle = (i + .5) * s <= x1 ? '#b8501c' : '#dcc594'; g.fillRect(i * s, H - k, Math.max(1, s - .5), k); }
    g.fillStyle = '#4a2f20'; g.font = '500 11px Fredoka'; for (const y of [1900, 1950, 2000]) { g.textAlign = y === 1900 ? 'left' : 'center'; g.fillText(y, (y - 1900 + (y > 1900 ? .5 : 0)) * s, h - 1); }
    g.fillStyle = '#5b3520'; g.beginPath(); g.roundRect(cl(x1 - 2, 0, w - 4), 0, 4, H + 2, 2); g.fill();
  }
  function bands(v) {   // while it loads: when the buildings of the town were made, from the list of towns
    const c = $('bands'); c.hidden = !v; if (!v) { return; } requestAnimationFrame(() => {
      const r = Math.min(3, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; c.width = w * r; c.height = h * r; const g = c.getContext('2d'), top = Math.max(...v, 1), s = w / v.length; g.scale(r, r); g.textAlign = 'center';
      v.forEach((n, i) => { const k = Math.max(2, n / top * (h - 52)); g.fillStyle = i ? '#cf8a4a' : '#8b5636'; g.beginPath(); g.roundRect(i * s + 3, h - 34 - k, s - 6, k, 4); g.fill(); g.fillStyle = '#4a2f20'; g.font = '600 12px Fredoka'; g.fillText(num(n), i * s + s / 2, h - 39 - k); g.font = '500 11px Fredoka'; if (i) { g.fillText(i === 7 ? '2010' : 1940 + i * 10, i * s + s / 2, h - 19); } });
      g.font = '500 11px Fredoka'; g.textAlign = 'left'; g.fillText('<1950', 3, h - 19); g.textAlign = 'center'; g.font = '400 11px Fredoka'; g.fillText(EN ? 'Buildings standing today, by decade' : 'Edificios que siguen en pie, por década', w / 2, h - 2); });
  }

  // ---------- the card of a house
  function yearLine(b) { return !b.year ? T('noYear') : b.year === 1900 ? T('old') : b.year < 1900 || b.year % 10 === 0 ? T('around', { a: b.year }) : T('built', { a: b.year }); }
  const itIs = b => !b.year ? T('noYear') : b.year === 1900 ? T('itIsOld') : T(b.year < 1900 || b.year % 10 === 0 ? 'itIsAround' : 'itIs', { a: b.year });
  function about(b) {
    const l = film.town.list, out = []; if (b.year) { const upTo = l.filter(x => x.year && x.year <= b.year).length, same = l.filter(x => x.year === b.year).length, all = film.town.count; if (upTo < all * .5 || b.year <= 1900) { out.push(T('first', { a: num(upTo), b: num(all) })); } else { out.push(T('then', { a: num(upTo - same), b: num(all) })); } if (b.year > 1900) { out.push(same > 1 ? T('same', { a: num(same) }) : T('sameOne')); } }
    const p = people(b.year); if (p) { out.push(p); } if (b.year > 1900 && b.year % 10 === 0) { out.push(T('roundNote')); } return out;
  }
  const popOf = () => { const p = facts && (facts.pop || facts.population); return p ? (Array.isArray(p) ? p : Object.entries(p)).map(a => [Number(a[0]), Number(a[1])]).filter(a => a[0] && a[1]).sort((a, b) => a[0] - b[0]) : []; };
  function people(y) { if (!y) { return ''; } let best = null; for (const p of popOf()) { if (!best || Math.abs(p[0] - y) < Math.abs(best[0] - y)) { best = p; } } return best && Math.abs(best[0] - y) <= 6 ? T('pop', { y: best[0], a: num(best[1]), t: (town.of ? byId.get(town.of) : town).name }) : ''; }
  const giant = b => new URL('../teselo/gigante/?c=p' + town.id.slice(0, 5) + (EN ? '&lang=en' : '') + (b ? '#casa=' + b.ref : ''), ROOT).href;
  function show(b, note) {
    if (!b) { drop(); return; } house = b; if (film.setEnd) { film.setEnd(b); } const kind = [b.name || (USE[b.use] || [])[EN ? 1 : 0], b.homes > 1 ? T('homes', { a: num(b.homes) }) : '', b.floors > 1 && b.guess === false ? T('floors', { a: b.floors }) : '', b.ruin ? T('ruin') : ''].filter(Boolean).join(' · ');
    const two = el('div', { className: 'two' }, b.year > 1901 ? el('button', { className: 'big', textContent: T('seeYear', { a: b.year }), onclick: () => { film.setYear(b.year + .85); } }) : null, el('button', { className: 'big go', textContent: T('sendHouse'), onclick: () => sendSheet(true) })); if (two.children.length < 2) { two.style.gridTemplateColumns = '1fr'; } two.append(el('a', { className: 'big giant', href: giant(b), target: '_blank', rel: 'noopener', textContent: T('giant'), onclick: () => tell('install') }));
    const n = note || (given && !note ? T('sent') : ''); given = false;
    $('card').replaceChildren(...[n && el('small', { textContent: n }), el('b', { textContent: yearLine(b) }), kind && el('p', { className: 'kind', textContent: kind }), el('p', { textContent: about(b).join(' ') }), two, el('button', { className: 'ic x', ariaLabel: T('close'), innerHTML: $('close').innerHTML, onclick: () => { drop(); film.clearPick && film.clearPick(); } })].filter(Boolean)); $('card').hidden = false; B.dataset.card = 1; inset();
  }
  const remark = () => { if (film && B.dataset.card && film.mark) { film.mark(house); } };
  function drop() { if (B.dataset.card) { $('card').hidden = true; delete B.dataset.card; inset(); } }

  // ---------- sheets
  let stopVideo = null, from = null;
  function sheet(...kids) { from = from || D.activeElement; if (film && B.dataset.p === 'play') { film.pause(); } $('body').replaceChildren(...kids.filter(Boolean)); $('sheet').hidden = $('shade').hidden = false; $('body').scrollTop = 0; }
  function shut() { if (stopVideo) { stopVideo(); stopVideo = null; } if ($('sheet').hidden) { return; } $('sheet').hidden = $('shade').hidden = true; $('body').replaceChildren(); if (from && from.focus) { from.focus({ preventScroll: true }); } from = null; }
  $('close').onclick = $('shade').onclick = shut; addEventListener('keydown', e => { if (e.key === 'Escape') { shut(); } });

  // ---------- find my house. The page asks for every street number inside the circle at once, so nobody learns which one you look for
  const SMALL = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'i', 'da', 'do', 'dos', 'das', 'les', 'els', 'dels']);
  function streetName(s) {
    s = s.split(' / ')[0].replace(/^[^,]*,\s*(?=CALLEJ|CAMI|CARRE|AVEN)/, '').trim(); const m = s.match(/^(\S+) (.*?) (DE LA|DE LAS|DE LOS|DEL|DE|LA|LAS|LOS|EL|DA|DO)$/); if (m) { s = `${m[1]} ${m[3]} ${m[2]}`; }
    s = s.replace(/^(CALLE|CARRER) (?=(TRAVESIA|CUESTA|CARRETERA|CAMINO|AVENIDA|PLAZA|PASEO|RONDA|PASAJE|CALLEJON|URBANIZACION|TRAVESSIA|AVINGUDA|PASSEIG) \S)/, '');
    return s.toLowerCase().split(' ').map((w, i) => i && SMALL.has(w) ? w : w.replace(/^([^a-zà-ÿ]*)([a-zà-ÿ])/, (x, a, b) => a + b.toUpperCase()).replace(/^([DL]['’])([a-zà-ÿ])/, (x, a, b) => a + b.toUpperCase())).join(' ');
  }
  async function getStreets() {
    if (streets) { return streets; } const me = turn, c = film.town.centre, R = film.town.R, dy = R / 110574, dx = R / (111320 * Math.cos(c.lat * Math.PI / 180)), M = new Map(); let from = 0;
    for (;;) {
      const r = await fetch(`https://api-features.idee.es/collections/address/items?f=csv&limit=10000&offset=${from}&bbox=${(c.lon - dx).toFixed(5)},${(c.lat - dy).toFixed(5)},${(c.lon + dx).toFixed(5)},${(c.lat + dy).toFixed(5)}&properties=component_ThoroughfareName,locator_designator_addressNumber,locator_designator_addressNumberExtension`); if (!r.ok) { throw new Error('streets ' + r.status); }
      const L = (await r.text()).replace(/^\uFEFF/, '').trim().split(/\r?\n/), H = L[0].split(','), ix = ['x', 'y', 'component_ThoroughfareName', 'locator_designator_addressNumber', 'locator_designator_addressNumberExtension'].map(k => H.indexOf(k));
      for (let i = 1; i < L.length; i++) { const v = (L[i].match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map(x => x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')), raw = v[ix[2]]; if (!raw) { continue; } let s = M.get(raw); if (!s) { const name = streetName(raw); M.set(raw, s = { name, key: plain(raw + ' ' + name), snd: sound(raw), nums: [] }); } if (v[ix[3]] && v[ix[3]] !== '0') { s.nums.push({ n: parseInt(v[ix[3]], 10), t: v[ix[3]] + (v[ix[4]] ? ' ' + v[ix[4]] : ''), lon: Number(v[ix[0]]), lat: Number(v[ix[1]]) }); } }
      if (L.length < 10001 || from >= 30000) { break; } from += 10000;
    }
    if (me !== turn) { throw new Error('other town'); } for (const s of M.values()) { s.nums.sort((a, b) => a.n - b.n || a.t.localeCompare(b.t)); } streets = [...M.values()].filter(s => s.nums.length); return streets;
  }
  const KINDS = /\b(calle|c|cl|avenida|avda|av|plaza|pl|pza|paseo|carrer|rua|kalea|travesia|camino|carretera|ctra|de|del|la|las|los|el|numero|num|n)\b/g;
  function findStreet(q) {
    const nm = q.match(/(?:^|[\s,ºn.])(\d{1,4})\s*([a-z])?\s*$/i), text = nm ? q.slice(0, nm.index) : q, all = plain(text), k = (all.replace(KINDS, ' ').replace(/ +/g, ' ').trim() || all).split(' ').filter(Boolean), n = nm ? Number(nm[1]) : 0; if (!k.length) { return { l: [], n }; } const out = [];
    for (const s of streets) { const ws = s.key.split(' '), wz = s.snd.split(' '); let sc = 0; for (const w of k) { const z = sound(w); let b = ws.some(x => x === w) ? 0 : ws.some(x => x.startsWith(w)) ? .5 : wz.some(x => x.startsWith(z)) ? .8 : 9; if (b > 5 && z.length > 3) { const d = Math.min(...wz.map(x => off(z, x, 1))); b = d < 50 ? 2 + d : 9; } sc += b; } if (sc < 5 * Math.max(1, k.length * .6) && sc < 9) { out.push([sc + ws.length * .02 - (all && s.key.includes(all) ? .4 : 0) + (n && !s.nums.some(x => x.n === n) ? .3 : 0), s]); } }
    out.sort((a, b) => a[0] - b[0]); return { l: out.slice(0, 12).map(x => x[1]), n };
  }
  function goHouse(h, note) { shut(); house = h; film.goTo(h, { fly: true }); show(h, note); }
  function findSheet() {
    const box = el('div', { id: 'streets' }), inp = el('input', { id: 'addr', autocomplete: 'off', placeholder: T('fPh'), ariaLabel: T('fPh') }), msg = el('p', { className: 'note' }); inp.spellcheck = false;
    const pick = (s, x) => { const h = film.near(x.lon, x.lat); if (h) { goHouse(h, T('near', { a: s.name + ' ' + x.t })); } else { box.replaceChildren(el('p', { textContent: T('fNone') })); } };
    const nums = s => { inp.value = s.name + ' '; inp.focus({ preventScroll: true }); box.replaceChildren(el('p', { textContent: `${s.name}. ${T('fNums')}` }), el('div', { className: 'nums' }, ...s.nums.map(x => el('button', { textContent: x.t, onclick: () => pick(s, x) })))); };
    const draw = () => {
      if (!streets) { return; } if (!inp.value.trim()) { const m = [...streets].sort((a, b) => b.nums.length - a.nums.length)[0]; box.replaceChildren(el('p', { textContent: m ? T('fHow', { a: m.name + ' ' + (m.nums.find(x => x.n > 4 && x.t === String(x.n)) || m.nums[0]).t }) : T('fNone') })); return; }
      const { l, n } = findStreet(inp.value); if (!l.length) { box.replaceChildren(el('p', { textContent: T('fNone') })); return; }
      box.replaceChildren(...l.map(s => { const x = n && s.nums.find(v => v.n === n); return el('button', { className: 'hit', onclick: () => x ? pick(s, x) : nums(s) }, el('b', { textContent: s.name + (x ? ' ' + x.t : '') })); }));
    };
    inp.oninput = draw; inp.onkeydown = e => { if (e.key === 'Enter') { const b = box.querySelector('button'); if (b) { b.click(); } } };
    const gps = el('button', { className: 'big', textContent: T('fGps'), onclick: () => {
      msg.textContent = T('gpsWait'); if (!navigator.geolocation) { msg.textContent = T('gpsNo'); return; }
      navigator.geolocation.getCurrentPosition(p => { if (!film || $('sheet').hidden) { return; } const { longitude: o, latitude: a, accuracy: r } = p.coords, c = film.town.centre, km = Math.hypot((o - c.lon) * 111.32 * Math.cos(a * Math.PI / 180), (a - c.lat) * 110.57); if (km > 5) { msg.textContent = T('gpsFar', { a: num(km) }); return; } const h = film.near(o, a); if (!h) { msg.textContent = T('gpsOut'); return; } goHouse(h, T('gpsRough', { a: num(Math.max(5, r)) })); }, () => { msg.textContent = T('gpsNo'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
    } });
    const tap = el('button', { className: 'big', textContent: T('fTap'), onclick: () => { shut(); if (film.skip && B.dataset.p !== 'end') { film.skip(); } $('ground').textContent = T('fTapHint'); $('ground').dataset.k = 'tap'; } });
    msg.textContent = T('fNote'); box.replaceChildren(el('p', { textContent: T('fLoad') })); sheet(el('h2', { textContent: T('fTitle') }), inp, box, el('div', { className: 'col' }, gps, tap), msg); inp.focus({ preventScroll: true });
    getStreets().then(draw).catch(() => { box.replaceChildren(el('p', { textContent: T('fErr') })); });
  }
  $('mine').onclick = findSheet;

  // ---------- send it
  function sendSheet(withHouse) {
    const can = Share.canVideo(), mark = el('input', { type: 'checkbox', checked: !!(house && withHouse) }), name = place(town), h = () => house && mark.checked ? house : null;
    const words = () => h() && h().year ? T('msgHouse', { a: name, y: h().year === 1900 ? (EN ? '1900 or earlier' : '1900 o antes') : h().year < 1900 || h().year % 10 === 0 ? (EN ? 'around ' : 'hacia ') + h().year : h().year }) : T('msg', { a: name });
    const note = el('p', { className: 'note' }), info = () => ({ name, prov: where(town), house: h(), line: h() ? itIs(h()) : '', url: HOME.replace('https://', '') + town.slug, count: countLine, en: EN });
    const file = (blob, ext) => new File([blob], `${town.slug}.${ext}`, { type: blob.type.split(';')[0] });
    const done = (blob, ext, title) => {
      const f = file(blob, ext), url = URL.createObjectURL(blob), msg = el('p', { className: 'note' }), able = navigator.canShare && navigator.canShare({ files: [f] }), v = ext === 'jpg' ? el('img', { id: 'prev', src: url, alt: '' }) : el('video', { id: 'prev', src: url, controls: true, playsInline: true, loop: true, muted: true, autoplay: true });
      const save = el('a', { className: 'big' + (able ? '' : ' go'), href: url, download: f.name, textContent: T('save'), onclick: () => { msg.textContent = T('saved'); tell('share'); } }), text = words() + ' ' + link(h());
      sheet(el('h2', { textContent: title }), v, el('div', { className: 'col', style: able ? 'grid-template-columns:1fr 1.4fr' : '' }, save, able && el('button', { className: 'big go', textContent: T('share'), onclick: () => navigator.share({ files: [f], text }).then(() => tell('share')).catch(() => null) })), msg); window.lastFile = f; remark();
    };
    const video = el('button', { className: 'big go', textContent: T('sVideo'), onclick: async () => {
      const I = info(), stop = { off: false }, cv = el('canvas', { id: 'prev', width: 720, height: 1280 }), p = el('p', { textContent: T('making', { a: 0 }) }), u = el('u'), t0 = performance.now(); B.dataset.making = 1;
      sheet(el('h2', { textContent: T('sTitle', { a: name }) }), cv, el('div', { className: 'bar' }, u), p, el('button', { className: 'big', textContent: T('cancel'), onclick: shut })); stopVideo = () => { stop.off = true; };
      try {
        const r = await Share.video(film, I, cv, stop, k => { u.style.transform = `scaleX(${k})`; const s = (performance.now() - t0) / 1000; p.textContent = T('making', { a: Math.round(k * 100) }) + (k > .08 ? ', ' + T('left', { a: Math.max(1, Math.ceil(s / k - s)) }) : ''); });
        stopVideo = null; if (r && !stop.off) { done(r.blob, r.ext, T('ready')); }
      } catch (e) { console.warn(e); stopVideo = null; if (!stop.off) { sendSheet(withHouse); $('body').querySelector('.note').textContent = T('failed'); } } delete B.dataset.making; remark();
    } });
    const card = el('button', { className: 'big' + (can ? '' : ' go'), textContent: T('sCard'), onclick: async () => { try { done(await Share.card(film, info()), 'jpg', T('readyP')); } catch (e) { console.warn(e); } } });
    const only = el('button', { className: 'big', textContent: T('sLink'), onclick: async () => { const url = link(h()); if (navigator.share) { try { await navigator.share({ title: town.name, text: words(), url }); tell('share'); return; } catch (e) { if (e.name === 'AbortError') { return; } } } try { await navigator.clipboard.writeText(words() + ' ' + url); note.textContent = T('copied'); tell('share'); } catch (e) { note.textContent = url; } } });
    note.textContent = can ? T('sVideoNote', { a: Share.seconds }) : T('noVideo');
    sheet(el('h2', { textContent: T('sTitle', { a: name }) }), house && el('label', { className: 'tick' }, mark, el('span', { textContent: T('sHouse') })), house && el('p', { className: 'note', textContent: T('sHouseNote') }), el('div', { className: 'col' }, can && video, card, only), note);
  }
  $('send').onclick = () => sendSheet(!!house);

  // ---------- facts and sources
  function infoSheet() {
    const f = [], a = D.querySelector('article.about'), l = town && facts && facts.lines ? facts.lines[EN ? 'en' : 'es'] || [] : [];
    if (town) { f.push(el('h2', { textContent: town.name })); if (a && a.dataset.id === (town.of || town.id)) { f.length = 0; f.push(a.cloneNode(true)); } else if (l.length) { f.push(el('ul', { className: 'facts' }, ...l.map(t => el('li', { textContent: t })))); } }
    f.push(el('h3', { textContent: T('what') }), ...['w1', 'w2', 'w3'].map(k => el('p', { textContent: T(k) })), el('h3', { textContent: T('src') }), el('p', { textContent: T('srcT') }), el('h3', { textContent: T('priv') }), el('p', { textContent: T('privT') }));
    const bk = town && bookOf(town); if (bk) { f.push(el('a', { className: 'big go', href: bk[0], target: '_blank', rel: 'noopener', textContent: bk[1], onclick: () => tell('book') })); }
    f.push(el('h3', { textContent: T('tes') }), el('p', { textContent: T('tesT') }), el('div', { className: 'col' }, el('a', { className: 'big', href: town ? giant(house) : 'https://cesio.es/teselo/gigante/', target: '_blank', rel: 'noopener', textContent: T('tesA'), onclick: () => tell('install') }), el('a', { className: 'big', href: 'https://play.google.com/store/apps/details?id=io.github.ces107.teselo', target: '_blank', rel: 'noopener', textContent: T('tesB') }))); sheet(...f);
  }
  $('name').onclick = $('credit').onclick = $('credit0').onclick = infoSheet;

  // ---------- start: /pueblos/<slug>/, ?p=<code> or the first screen
  const src = matchMedia('(min-aspect-ratio:1/1)').matches ? 'page/hero-wide.mp4' : 'page/hero.mp4', id = Q.get('p') || (D.querySelector('meta[name=pueblo]') || {}).content, ref = (location.hash.match(/casa=([0-9A-Za-z]+)/) || [])[1];
  if (id) { const v = Q.get('pueblo') && !id.includes('-') ? id + '-' + Q.get('pueblo') : id; say('wait'); (v.includes('-') ? loadAll() : load()).then(() => { const t = byId.get(v) || byId.get(id.slice(0, 5)); if (t) { open(t, ref, true); } else { home(); } }).catch(() => { town = { name: '', id }; fail(T('listErr')); $('waitbox').querySelector('button').onclick = () => location.reload(); }); }
  else { if (!(navigator.connection && navigator.connection.saveData)) { $('loop').src = src; } hits(); }
  tell('open');
  window.app = { open: i => loadAll().then(() => open(byId.get(i))), search: async q => (await loadAll(), search(q)), findStreet: async q => (await getStreets(), findStreet(q)), get film() { return film; }, get t() { return film && film.town; }, slugs: async () => (await load(), [...bySlug].map(([k, v]) => [v.id, k])), link, streets: getStreets, show, goHouse };
})();
