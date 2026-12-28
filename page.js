// The page around the film: find a town, say which house was the family's, watch, send it. The film itself is film.js; the video and the pictures are share.js
(function () {
  'use strict';
  const $ = id => document.getElementById(id), D = document, B = D.body, cl = (v, a, b) => Math.max(a, Math.min(b, v)), wait = ms => new Promise(r => setTimeout(r, ms));
  const Q = new URLSearchParams(location.search), EN = (Q.get('lang') || (/^(es|ca|gl|eu|ast|an|oc)\b/i.test(navigator.language || 'es') ? 'es' : 'en')) === 'en', LG = EN ? 'en' : 'es';
  const base = D.querySelector('base') || D.head.insertBefore(D.createElement('base'), D.head.firstChild), ROOT = new URL(base.getAttribute('href') || '.', location.href).href; base.href = ROOT; D.documentElement.lang = LG;
  const num = n => Math.round(n).toLocaleString(EN ? 'en-GB' : 'es-ES', { useGrouping: 'always' });
  const HOME = 'https://cesio.es/pueblos/';   // the public address written in what people send

  // ---------- every line, Spanish and English
  const W = {
    h1: ['Mira crecer tu pueblo, casa a casa', 'Watch a Spanish town grow, house by house'],
    lead: ['Cada edificio aparece en el año en que se construyó.', 'Every building appears in the year it was built.'],
    ph: ['Tu pueblo o el de tus abuelos', 'Your family’s town in Spain'],
    none: ['No encontramos ese nombre. Prueba con el del ayuntamiento.', 'We cannot find that name. Try the name of its town council.'],
    listErr: ['No se ha podido cargar la lista de pueblos. Comprueba la conexión y vuelve a escribir.', 'The list of towns did not load. Check your connection and type again.'],
    of: ['pertenece a', 'part of'], provOf: ['Provincia de {a}', 'Province of {a}'], back: ['Buscar otro pueblo', 'Find another town'], close: ['Cerrar', 'Close'],
    again1: ['Volver a {a}', 'Back to {a}'], with1: ['con la casa de tu familia', 'with your family’s house'], withN: ['con {a} casas de tu familia', 'with {a} houses of your family'],
    sndOn: ['Activar el sonido', 'Turn sound on'], sndOff: ['Quitar el sonido', 'Turn sound off'], play: ['Ver desde el principio', 'Watch from the start'], pause: ['Parar', 'Pause'], go: ['Seguir', 'Continue'], when: ['Año', 'Year'],
    mine: ['Buscar mi casa', 'Find my house'], more: ['Añadir otra casa', 'Add another house'], send: ['Enviar', 'Send'],
    credit: ['Datos y fuentes: {a} · Mapas y fotos: IGN', 'Facts and sources: {a} · Maps and photos: IGN'],
    n0: ['Cargando los edificios', 'Loading the buildings'], agesT: ['Edificios que siguen en pie, según el año en que se construyeron', 'Buildings standing today, by the year they were built'], a0: ['1900 o antes', '1900 or before'], aX: ['Sin año', 'No year'],
    count: ['En {y} ya estaban {a} de los {b} edificios de hoy', 'In {y}, {a} of today’s {b} buildings were already here'], countP: ['En {y} ya estaban {a} de los {b} edificios que se ven', 'In {y}, {a} of the {b} buildings you see were already here'],
    countAll: ['{a} edificios de hoy, cada uno en su año', '{a} buildings of today, each in its year'], countPart: ['Se ve el centro del municipio: {a} de sus {b} edificios', 'You see the centre of the municipality: {a} of its {b} buildings'],
    drawn: ['Debajo de las casas: mapa antiguo dibujado a mano', 'Under the houses: old map drawn by hand'], map: ['Debajo de las casas: primer mapa impreso del IGN', 'Under the houses: first printed map'], y1956: ['Debajo de las casas: foto aérea de 1956-1957', 'Under the houses: aerial photo of 1956-57'], today: ['Debajo de las casas: foto aérea actual', 'Under the houses: aerial photo of today'],
    photosNo: ['Las fotos aéreas no han cargado.', 'The aerial photos did not load.'], sparse: ['En {y} vivían aquí {a} personas. De sus casas quedan pocas en pie.', '{a} people lived here in {y}. Few of their houses still stand.'],
    err: ['No se han podido cargar los edificios de {a}. Comprueba la conexión.', 'The buildings of {a} did not load. Check your connection.'], again: ['Volver a intentarlo', 'Try again'], other: ['Buscar otro pueblo', 'Find another town'],
    gl: ['Este navegador no puede dibujar en 3D. Prueba con Chrome o Safari actualizados.', 'This browser cannot draw in 3D. Try an up-to-date Chrome or Safari.'],
    // the question before the film
    qT: ['¿En qué calle vivía tu familia?', 'Which street did your family live on?'], qN: ['La película irá hasta el año en que se construyó esa casa.', 'The film will stop in the year that house was built.'], qSkip: ['Ver el pueblo sin elegir casa', 'Watch the town without a house'], qGot: ['{a}. La película empieza en cuanto cargue el pueblo.', '{a}. The film starts as soon as the town has loaded.'],
    // the card of a building
    nHouse: ['Esta casa', 'This house'], nBuild: ['Este edificio', 'This building'], nChurch: ['Esta iglesia', 'This church'], nCastle: ['Este castillo', 'This castle'], nRing: ['Esta plaza de toros', 'This bullring'], nHall: ['Este ayuntamiento', 'This town hall'], nShed: ['Esta nave', 'This industrial building'],
    is: ['{n} es de {y}', '{n} is from {y}'], y0: ['1900 o antes', '1900 or earlier'], ya: ['hacia {y}', 'around {y}'], noYear: ['El Catastro no dice su año', 'The land registry gives no year'], mainT: ['{a}, su capital', '{a}, its main town'], isC: ['{n} es del siglo {c}', '{n} is from the {c} century'], century: ['siglo {c}', '{c} century'], sBuild: ['Con el edificio señalado', 'With the building marked'], ofTown: ['{n} de {t}', '{n} in {t}'], unsure: ['No sabemos su año seguro', 'Its year is not certain'], undated: ['{a} edificios sin año seguro se ven desde el principio', '{a} buildings with no certain year are there from the start'],
    roundNote: ['El Catastro suele redondear los años acabados en 0.', 'The registry often rounds to years ending in 0.'],
    oldest: ['Está entre los {a} edificios más antiguos de los {b} que se ven.', 'It is among the {a} oldest of the {b} buildings you see.'],
    then: ['Cuando se construyó ya estaban {a} de los {b} edificios que se ven.', 'When it was built, {a} of the {b} buildings you see were already here.'], same: ['Ese año se construyeron {a}.', '{a} were built that year.'], sameOne: ['Es el único de ese año.', 'It is the only one from that year.'],
    pop: ['En {y} vivían {a} personas en {t}. Hoy,\u00a0{b}.', 'In {y}, {a} people lived in {t}. Today, {b}.'], popS: ['En {t} vivían {a} personas.', '{a} people lived in {t}.'], some: ['unas {a}', 'about {a}'],
    floors: ['{a} plantas', '{a} floors'], ruin: ['consta como ruina', 'listed as a ruin'], homes: ['{a} viviendas', '{a} homes'], details: ['Más datos', 'More facts'], seeYear: ['Ver el pueblo en {a}', 'See the town in {a}'],
    keep: ['Es de mi familia', 'It is my family’s'], sendOne: ['Enviar esta casa', 'Send this house'], add: ['Añadir la casa de mi familia', 'Add my family’s house'], drop: ['Quitar esta casa', 'Remove this house'], whose: ['¿De quién era?', 'Whose was it?'],
    sent: ['Te han enviado esta casa.', 'Someone sent you this house.'], sentN: ['Te han enviado {a} casas. Están marcadas en dorado.', 'Someone sent you {a} houses. They are marked in gold.'],
    k_: ['Casa de la familia', 'Family house'], kb: ['Casa de los bisabuelos', 'Great-grandparents’ house'], ka: ['Casa de los abuelos', 'Grandparents’ house'], kp: ['Casa de los padres', 'Parents’ house'], kt: ['Casa de los tíos', 'Aunt and uncle’s house'], kc: ['Casa que está cerrada', 'House now closed'],
    // find a house
    fTitle: ['Buscar mi casa', 'Find my house'], fPh: ['Calle y número', 'Street and number'], fLoad: ['Cargando las calles…', 'Loading the streets…'], fNote: ['Lo que escribes y tu posición no salen de este teléfono.', 'What you type and your position never leave this phone.'],
    fNone: ['Esa calle no está en la parte que se ve del municipio.', 'That street is not in the part of the municipality shown.'], fLike: ['Calles con un nombre parecido:', 'Streets with a similar name:'], fElse: ['¿Está en otro pueblo del municipio?', 'Is it in another village of the municipality?'],
    fErr: ['La lista de calles no se ha podido cargar. Puedes tocar tu casa en el mapa.', 'The list of streets did not load. You can tap your house on the map.'], fHow: ['Escribe la calle, por ejemplo «{a}».', 'Type the street, for example “{a}”.'],
    fNums: ['¿Qué número?', 'Which number?'], fGps: ['Estoy en casa: usar mi posición', 'I am at home: use my position'], fTap: ['Tocarla en el mapa', 'Tap it on the map'], fTapHint: ['Toca un edificio para ver su año', 'Tap a building to see its year'],
    gpsNo: ['El teléfono no ha dado tu posición. Escribe la calle o toca la casa en el mapa.', 'The phone gave no position. Type the street or tap the house.'], gpsWait: ['Buscando tu posición…', 'Finding your position…'], gpsFar: ['Estás a {a} km de aquí. Escribe la calle.', 'You are {a} km from here. Type the street.'], gpsOut: ['Estás fuera de la parte que se ve. Escribe la calle.', 'You are outside the part shown. Type the street.'], gpsRough: ['Tu posición puede fallar {a} metros. Si no es esta casa, toca la tuya.', 'Your position may be {a} metres off. If this is not your house, tap yours.'],
    near: ['{a}. Si no es este edificio, toca el tuyo.', '{a}. If it is not this building, tap yours.'],
    // send
    sTitle: ['Enviar {a}', 'Send {a}'], sHouse: ['Con esta casa señalada', 'With this house marked'], sHouses: ['Con las {a} casas señaladas', 'With the {a} houses marked'], sHouseNote: ['Quien lo reciba verá dónde está y podrá añadir otra.', 'Whoever receives it will see where it is and can add another.'], sHousesNote: ['Quien lo reciba verá dónde están y podrá añadir otra.', 'Whoever receives it will see where they are and can add another.'],
    goV: ['Enviar el vídeo', 'Send the video'], goP: ['Enviar la imagen', 'Send the picture'], goL: ['Enviar el enlace', 'Send the link'], svV: ['Guardar el vídeo', 'Save the video'], svP: ['Guardar la imagen', 'Save the picture'], save: ['Guardar', 'Save'], link: ['Copiar el enlace', 'Copy the link'],
    making: ['El vídeo se está haciendo en tu teléfono: {a} %', 'Your phone is making the video: {a}%'], left: ['quedan unos {a} segundos', 'about {a} seconds left'], pic: ['Preparando la imagen…', 'Preparing the picture…'], done: ['El vídeo está listo. Dura {a} segundos.', 'The video is ready. It lasts {a} seconds.'],
    copied: ['Enlace copiado', 'Link copied'], saved: ['Guardado en tus descargas', 'Saved to your downloads'], noVideo: ['Este navegador no puede hacer vídeos. Puedes enviar la imagen o el enlace.', 'This browser cannot make videos. You can send the picture or the link.'], failed: ['El vídeo no ha salido bien. Puedes enviar la imagen o el enlace.', 'The video failed. You can send the picture or the link.'],
    msg: ['Así creció {a}, casa a casa, hasta hoy.', 'How {a} grew, house by house, up to today.'], msg1: ['{n} de {a} es {y}. Mira cómo creció el pueblo a su alrededor. Puedes añadir la casa de tu familia.', '{n} in {a} is {y}. See the town grow around it. You can add your family’s house.'], msg0: ['Una casa de la familia en {a}. Mira cómo creció el pueblo a su alrededor. Puedes añadir la tuya.', 'A family house in {a}. See the town grow around it. You can add yours.'], msgN: ['{n} casas de la familia en {a}. Mira crecer el pueblo a su alrededor. Puedes añadir la tuya.', '{n} family houses in {a}. See the town grow around them. You can add yours.'],
    giant: ['Juego gratis: las casas de {a} forman un gigante que anda', 'Free game: the houses of {a} form a giant that walks'],
    famN: ['{a} casas de la familia', '{a} houses of the family'], whole: ['Ver todo el pueblo', 'See the whole town'],
    seeToo: ['Ver también', 'See also'], was: ['{y}. Solo los edificios que siguen en pie', '{y}. Only the buildings that still stand'],
    what: ['Qué estás viendo', 'What you are seeing'],
    w1: ['Solo salen los edificios que siguen en pie. Los que se derribaron no están en los datos.', 'Only buildings still standing appear. Demolished ones are not in the data.'],
    w2: ['El año es el que consta en el Catastro. «1900» suele querer decir «1900 o antes», y muchos años acabados en 0 son aproximados.', 'The year is the one in the land registry. “1900” often means “1900 or earlier”, and many years ending in 0 are rough.'],
    w3: ['La forma de cada edificio y sus plantas son las del Catastro, y se dibujan 3 metros por planta. Donde faltan las plantas, la altura es aproximada. Los colores, los tejados y las ventanas no son los reales.', 'The outline and floors of each building come from the land registry, drawn at 3 metres a floor. Where floors are missing, the height is a guess. Colours, roofs and windows are not the real ones.'],
    priv: ['Privacidad', 'Privacy'], privT: ['Contamos cuántas veces se abre, se ve y se envía cada pueblo, y cuántas se tocan los botones del gigante y del libro, sin cookies y sin saber quién eres. La casa que buscas y tu posición no salen de tu teléfono. Si envías una casa, va dentro del enlace: la ve quien lo recibe y nadie más. Los últimos pueblos y casas se guardan solo en este teléfono.', 'We count how often each town is opened, watched and sent, and how often the giant and book buttons are tapped, without cookies and without knowing who you are. The house you look for and your position never leave your phone. If you send a house, it travels inside the link: only the person who receives it sees it. Your latest towns and houses are kept on this phone only.'], forget: ['Borrar los pueblos y casas guardados aquí', 'Delete the towns and houses kept here'], forgot: ['Borrado', 'Deleted'],
    src: ['Fuentes', 'Sources'], srcT: ['Edificios, años y plantas: Dirección General del Catastro y registros de Navarra, Bizkaia, Gipuzkoa y Álava; años reunidos por IagoFrenandez en GitHub (CC BY 4.0; Gipuzkoa, CC BY-SA). Mapas, fotos aéreas y nombres de pueblos: CC BY 4.0 scne.es, Instituto Geográfico Nacional. Calles: CartoCiudad, CC BY 4.0 scne.es. Relieve: Mapzen, Tilezen y sus fuentes. Habitantes: INE y P. Vall Prat, Historical municipal boundaries of Spain (CC BY 4.0). Citas de hacia 1850: diccionario de Pascual Madoz. Iglesias, castillos y nombres de calles dibujados: © colaboradores de OpenStreetMap. Fechas de monumentos: Wikidata (CC0).', 'Buildings, years and floors: Dirección General del Catastro and the registers of Navarre, Bizkaia, Gipuzkoa and Álava; years gathered by IagoFrenandez on GitHub (CC BY 4.0; Gipuzkoa CC BY-SA). Maps, aerial photos and names of villages: CC BY 4.0 scne.es, Instituto Geográfico Nacional. Streets: CartoCiudad, CC BY 4.0 scne.es. Relief: Mapzen, Tilezen and their sources. People: INE and P. Vall Prat, Historical municipal boundaries of Spain (CC BY 4.0). Quotations from about 1850: dictionary by Pascual Madoz. Churches, castles and street names drawn: © OpenStreetMap contributors. Dates of monuments: Wikidata (CC0).'],
    tes: ['De los mismos autores', 'From the same makers'], tesB: ['Teselo, juego gratis para Android', 'Teselo, a free Android game'], book: ['Libro: {a}, casa a casa', 'Book: {a}, house by house'], bookP: ['Libro: los pueblos de {a}', 'Book: the towns of {a}'], bookE: ['Libro: los pueblos de España que quedaron bajo un embalse', 'Book: the villages of Spain now under a reservoir'], provs: ['Ver los pueblos por provincias', 'See the towns by province'],
    fewB: ['El Catastro solo tiene {n} edificios en el centro de {a}: muy pocos para la película.', 'The land register has only {n} buildings in the centre of {a}: too few for the film.'], fewV: ['En el mismo municipio hay más edificios en:', 'In the same municipality there are more in:'], fewGo: ['Verla de todos modos', 'Watch it anyway']
  };
  const PC = matchMedia('(hover:hover) and (pointer:fine)').matches, onPC = s => PC ? s.replace(/teléfono/g, 'ordenador').replace(/phone/g, 'computer') : s;   // the words name the machine in front of the reader
  const T = (k, v) => onPC(W[k][EN ? 1 : 0]).replace(/\{(\w)\}/g, (m, x) => v && v[x] !== undefined ? v[x] : m);
  const USE = { '1_residential': ['Vivienda', 'Housing'], '2_agriculture': ['Edificio agrícola', 'Farm building'], '3_industrial': ['Nave o almacén', 'Industry or storage'], '4_1_office': ['Oficinas', 'Offices'], '4_2_retail': ['Comercio', 'Shop'], '4_3_publicServices': ['Edificio público', 'Public building'], '5_ancillary': ['Anexo', 'Outbuilding'] };
  const REG = { '01': 'Arabako Foru Aldundia', 20: 'Gipuzkoako Foru Aldundia', 31: 'Gobierno de Navarra', 48: 'Bizkaiko Foru Aldundia' }, register = t => t && REG[t.id.slice(0, 2)] || 'Catastro';
  const PROV = 'Araba/Álava,Albacete,Alicante,Almería,Ávila,Badajoz,Illes Balears,Barcelona,Burgos,Cáceres,Cádiz,Castellón,Ciudad Real,Córdoba,A Coruña,Cuenca,Girona,Granada,Guadalajara,Gipuzkoa,Huelva,Huesca,Jaén,León,Lleida,La Rioja,Lugo,Madrid,Málaga,Murcia,Navarra,Ourense,Asturias,Palencia,Las Palmas,Pontevedra,Salamanca,Santa Cruz de Tenerife,Cantabria,Segovia,Sevilla,Soria,Tarragona,Teruel,Toledo,Valencia,Valladolid,Bizkaia,Zamora,Zaragoza,Ceuta,Melilla'.split(',');
  D.querySelectorAll('[data-t]').forEach(e => { e.textContent = T(e.dataset.t); }); D.querySelectorAll('[data-l]').forEach(e => e.setAttribute('aria-label', T(e.dataset.l))); $('credit').textContent = $('credit0').textContent = T('credit', { a: 'Catastro' });
  $('q').placeholder = T('ph'); $('q').setAttribute('aria-label', T('ph')); $('when').setAttribute('aria-label', T('when')); if (EN) { D.title = T('h1'); }
  const el = (tag, props, ...kids) => { const e = Object.assign(D.createElement(tag), props); e.append(...kids.filter(Boolean)); return e; }, btn = (text, onclick, cls) => el('button', { className: 'big' + (cls ? ' ' + cls : ''), textContent: text, onclick });

  // ---------- the heavy files come after the first picture is on the screen
  const loaded = new Set(); let engineP = null, seed = null;   // seed: the town of a static page, known before the list of towns arrives
  const script = s => loaded.has(s) ? null : new Promise((ok, no) => { const e = el('script', { src: s, async: false }); e.onload = () => { loaded.add(s); if (B.dataset.s === 'wait') { bar(loaded.size * .07, true); } ok(); }; e.onerror = () => { e.remove(); no(new Error(s)); }; D.head.append(e); });
  const painted = new Promise(r => requestAnimationFrame(() => setTimeout(r, 0))), late = Promise.race([painted, wait(400)]);
  const engine = () => engineP || (engineP = late.then(() => Promise.all(['three.min.js', 'town.js', 'sound.js', 'film.js', 'share.js'].map(script))).catch(e => { engineP = null; throw e; }));
  // the houses of a town are asked for once, also when the page wants them before the film does
  const askB = TownData.buildings; let memo = null; TownData.buildings = id => { if (!memo || memo.id !== id) { const m = memo = { id, p: askB(id) }; m.p.catch(() => { if (memo === m) { memo = null; } }); } return memo.p; };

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
    const names = [t.name, ...t.name.split('/'), ...(t.alt || []), t.main, OTHER[t.id]].filter(Boolean).map(plain); for (const n of [...names]) { if (ART.test(n)) { names.push(n.replace(ART, '')); } }
    const own = new Set([...t.name.split('/'), t.name, t.main, OTHER[t.id]].filter(Boolean).flatMap(x => [plain(x), plain(x).replace(ART, '')])); t.ways = [...new Set(names)]; t.minor = new Set(t.ways.filter(n => !own.has(n)).flatMap(n => [n, sound(n)])); t.snd = [...new Set(names.map(sound))]; t.big = Math.min(1.1, Math.log10(1 + (t.pop || t.n || 0)) * .2) - (t.of ? .6 : 0); byId.set(t.id, t);
  }
  async function load() {
    if (towns) { return towns; }
    const l = (await TownData.list()).filter(t => !(t.id.slice(0, 2) > '52')).map(t => seed && t.id === seed.id ? Object.assign(seed, t) : t), seen = new Map(); byId = new Map(); l.forEach(ready);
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
      let r = 99; for (const n of t.ways) { r = Math.min(r, (n === k ? 0 : n.startsWith(k + ' ') ? 1 : n.startsWith(k) ? 1.2 : n.includes(' ' + k) ? 2.2 : 99) + (t.minor.has(n) ? .8 : 0)); }
      if (r > 2) { for (const n of t.snd) { r = Math.min(r, (n === s ? 1.1 : n.startsWith(s) ? 1.8 : n.includes(' ' + s) ? 2.6 : 99) + (t.minor.has(n) ? .8 : 0)); } } if (r < 50) { out.push([r - t.big, t]); }
    }
    if (max && !out.some(r => r[0] < 1.9)) { const had = new Set(out.map(r => r[1])); for (const t of L) { if (had.has(t)) { continue; } let d = 99; for (const n of t.snd) { if (n[0] === s[0] || n[1] === s[0] || n[0] === s[1]) { d = Math.min(d, off(s, n, max)); } } if (d < 50) { out.push([3 + d - t.big, t]); } } }
    out.sort((a, b) => a[0] - b[0]); return out.slice(0, 7).map(r => r[1]);
  }
  const provLine = t => t.prov === t.name || t.name.split('/').includes(t.prov) ? (/^(ceuta|melilla)$/i.test(t.prov) ? '' : T('provOf', { a: t.prov })) : t.prov;
  const where = t => t.of && byId.get(t.of) ? `${T('of')} ${byId.get(t.of).name}, ${t.prov}` : t.main && TownData.title ? `${TownData.title(t).replace(/^[^,]*, /, '')}, ${t.prov}` : provLine(t);
  const broken = s => s.replace(/\//g, '/\u200b'), under = t => t.of ? where(t) : t.main ? T('mainT', { a: t.main }) + ' · ' + t.prov : provLine(t);   // under the name: where it is, and which town is seen when the council has another name
  const hitRow = (t, name, sub, go) => el('button', { className: 'hit', onclick: go || (() => open(t)) }, el('b', { textContent: name || t.name }), el('span', { textContent: sub === undefined ? where(t) : sub }));

  // the last towns, on this phone only
  const KEY = 'pueblos', kept = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }, keepAll = l => { try { if (l.length) { localStorage.setItem(KEY, JSON.stringify(l)); } else { localStorage.removeItem(KEY); } } catch (e) { /* a private window keeps nothing */ } };
  function remember() { if (town) { keepAll([{ id: town.id, k: kinText(), s: kin.map(x => x.st || '') }, ...kept().filter(x => x.id !== town.id)].slice(0, 4)); } }
  async function hits() {
    const q = $('q').value, n = ++asked, old = kept(); try { await load(); if (plain(q).length > 2 || (!q.trim() && old.some(x => x.id.includes('-')))) { await loadAll().catch(() => null); } } catch (e) { $('hits').replaceChildren(el('p', { className: 'none', textContent: T('listErr') })); return; } if (n !== asked) { return; }
    if (!q.trim()) {
      const mine = old.map(x => [byId.get(x.id), x]).filter(x => x[0]), chips = (mine.length ? mine.slice(1).map(x => x[0]) : ['09134', '44049', '13082'].map(i => byId.get(i)).filter(Boolean)), first = mine[0];
      $('hits').replaceChildren(...[first && (() => { const [t, x] = first, k = x.k ? x.k.split(',').length : 0, b = hitRow(t, T('again1', { a: t.name }), k ? T(k > 1 ? 'withN' : 'with1', { a: k }) : where(t), () => open(t, { refs: x.k, streets: x.s })); b.classList.add('last'); return b; })(), chips.length && el('div', { className: 'chips' }, ...chips.map(t => { const x = old.find(o => o.id === t.id); return el('button', { textContent: t.name, onclick: () => open(t, x && x.k ? { refs: x.k, streets: x.s } : {}) }); }))].filter(Boolean)); return;
    }
    const h = search(q); $('hits').replaceChildren(...(h.length ? h.map(t => { const k = plain(q), own = t.name.split('/').some(x => (' ' + plain(x)).includes(' ' + k)), cap = !own && t.main && plain(t.main).startsWith(k), part = !own && !cap && k.length > 2 && (t.alt || []).flatMap(x => x.split('/')).find(x => (' ' + plain(x)).includes(' ' + k)); return hitRow(t, cap ? t.main : t.name, part ? where(t) + ' · ' + part : undefined); }) : [el('p', { className: 'none', textContent: T('none') })]));
  }
  $('q').oninput = hits; $('q').onfocus = () => { B.dataset.typing = 1; loadAll().catch(() => null); engine().catch(() => null); };
  $('q').onblur = () => { setTimeout(() => { if (D.activeElement !== $('q') && !$('q').value) { delete B.dataset.typing; } }, 150); };
  $('q').onkeydown = e => { if (e.key === 'Enter') { const b = $('hits').querySelector('button.hit'); if (b) { b.click(); } } };

  // how often each town is opened, seen and sent: a count for the town, never the house, the position or the person
  function tell(ev) { if (location.hostname !== 'cesio.es') { return; } try { navigator.sendBeacon('https://gamekit-api.onrender.com/v1/city/web', new Blob([JSON.stringify({ ev, city: 'pueblos', block: town ? Number(town.id.slice(0, 5)) : -1 })], { type: 'text/plain' })); } catch (e) { /* no matter */ } }

  // ---------- one town
  let film = null, town = null, house = null, facts = null, st = null, turn = 0, given = false, hist = null, streets = null, streetsP = null, lastTick = -1, everything = null;
  let kin = [];   // the family's houses: [{ h: building, w: whose (one letter), st: 'Calle Cimadevilla 4' }]. The first one leads the film
  const WHO = ['', 'b', 'a', 'p', 't', 'c'], who = w => T('k' + (WHO.includes(w) && w ? w : '_')), kinOf = h => kin.find(x => x.h === h);
  const text = l => l.map(x => x.h.ref + (x.w ? '.' + x.w : '')).join(','), kinText = () => text(kin);
  const readKin = s => String(s || '').split(',').map(a => a.match(/^([0-9A-Za-z]{3,20})(?:\.([a-z]))?$/)).filter(Boolean).slice(0, 12).map(m => ({ ref: m[1], w: m[2] || '' }));
  const say = s => { B.dataset.s = s; };
  const tail = t => { const q = [t.of ? 'pueblo=' + t.id.split('-')[1] : '', EN ? 'lang=en' : ''].filter(Boolean).join('&'); return q ? '?' + q : ''; };
  const link = l => HOME + town.slug + '/' + tail(town) + (l && l.length ? '#casa=' + text(l) : '');
  const place = t => t.of && byId.get(t.of) ? t.name + ' (' + byId.get(t.of).name + ')' : t.name;
  const local = t => Q.get('p') || /index\.html$/.test(location.pathname) || location.protocol === 'file:' ? ROOT + 'index.html?p=' + t.id + (Q.get('lang') ? '&lang=' + Q.get('lang') : '') : ROOT + (t.slug || byId.get(t.of).slug) + '/' + tail(t);

  // Back closes what is on top first (a sheet, then a card), then leaves the town, then the first screen
  const lvl = { card: 0, sheet: 0 }, over = () => history.state && history.state.over || 0, used = () => Math.max(lvl.card, lvl.sheet);
  function up(kind) {
    if (lvl[kind]) { return; } const n = used() + 1; lvl[kind] = n; if (over() >= n) { return; }
    if (town && B.dataset.s !== 'home' && !(history.state && history.state.town)) { const u = location.href; history.replaceState({ home: 1 }, '', Q.get('p') || /index\.html$/.test(location.pathname) ? ROOT + 'index.html' : ROOT); history.pushState({ town: town.id }, '', u); }   // who came by a link gets the search behind the town
    history.pushState(Object.assign({}, history.state, { over: n }), '');
  }
  function down(kind, quiet) { lvl[kind] = 0; if (!quiet && over() > used()) { history.go(used() - over()); } }

  async function open(t, o) {   // o: refs (houses of the family), streets (their names, only known on this phone), stay (the address is already right), anyway (also a film of few houses), carry (what was typed), sent (they came in a link)
    o = o || {}; const me = ++turn, first = readKin(o.refs); stopWork(); if (film) { film.close(); film = null; } memo = null; $('q').blur(); hideSheet(); hideCard(); lvl.card = lvl.sheet = 0; town = t; house = null; kin = []; facts = null; streets = streetsP = everything = null; lastTick = -1; pend = null; skipped = false; clearTimeout(hintT); hints.length = 0; $('ground').className = ''; $('tags').replaceChildren(); $('was').hidden = true; delete B.dataset.snd; delete B.dataset.ask; delete B.dataset.p; delete B.dataset.dark; delete B.dataset.hold; delete B.dataset.typed; delete B.dataset.close;
    given = !!(o.sent && first.length); const main = t.of && byId.get(t.of) || t; if (t.of) { t.slug = main.slug; } fail.o = o;
    if (!o.stay) { history[over() ? 'replaceState' : 'pushState']({ town: t.id }, '', local(t)); } D.title = t.name + ' · ' + T('h1');
    const wb = $('waitbox'); if (wb.dataset.id !== t.id) { $('ages').replaceChildren(); wb.dataset.id = t.id; } wb.querySelector('b').textContent = broken(t.name); wb.querySelector('span').textContent = under(t); wb.querySelector('em').replaceChildren(T('n0')); bar(.03); say('wait');
    $('name').firstChild.textContent = broken(t.name); $('name').lastChild.textContent = under(t); $('credit').textContent = T('credit', { a: register(t) });
    if (!hasGL()) { hideQuestion(); fail(T('gl')); return; }
    if (!first.length && !o.anyway && !Q.has('ver')) { question(me, o.carry); } else { hideQuestion(); }
    if (TownData.facts) { TownData.facts(t.id).then(f => { if (me === turn) { facts = Object.assign(facts || {}, f); } }).catch(() => null); }
    if (!local(t).includes('?p=')) { const a0 = D.querySelector('article.about'); (a0 && a0.dataset.id === main.id ? Promise.resolve(a0) : fetch(ROOT + main.slug + '/').then(x => x.ok ? x.text() : '').then(h => { const a = h && new DOMParser().parseFromString(h, 'text/html').querySelector('article.about'); if (a && me === turn) { D.querySelectorAll('article.about').forEach(x => x.remove()); D.body.append(D.importNode(a, true)); } return a; })).then(a => { if (a && me === turn) { facts = Object.assign(JSON.parse(a.querySelector('script').textContent), facts || {}); } }).catch(() => null); }
    try {
      TownData.buildings(t.id).then(all => { if (me === turn) { everything = all; ages(all); if (pend || B.dataset.typed) { getStreets().catch(() => null); } } }).catch(() => null);
      await engine(); if (me !== turn) { return; }
      const f = await Film.open($('c'), t.id, { name: t.name, onProgress: k => { if (me === turn) { bar(k); } }, onTick: s => { if (me === turn) { tick(s); } }, onEnd: () => { if (me === turn) { ended(); } }, onPick: h => { if (me === turn) { picked(h); } } });
      if (me !== turn) { f.close(); return; } film = f; if (!o.anyway && !first.length && f.town.count < 25 && await few(t, f.town.list.length, me)) { return; } if (me !== turn) { return; }
    } catch (e) { console.warn(e); if (me === turn) { hideQuestion(); fail(T('err', { a: t.name })); } return; }
    for (const [i, k] of first.entries()) { const h = film.town.list.find(b => b.ref === k.ref); if (h) { kin.push({ h, w: k.w, st: o.streets && o.streets[i] || '' }); } }
    const bk = bookOf(t); $('book').hidden = !bk; if (bk) { $('book').href = bk[0]; $('book').textContent = bk[1]; $('book').onclick = () => tell('book'); } seeToo(me);
    if (pend || skipped || $('who').hidden) { begin(); } else { B.dataset.ask = 1; say('film'); if (film.opening) { film.seek(-film.opening); } else { film.setYear(2027); film.whole(); } } window.ready = true;
  }
  function begin() {   // the question is answered or left out: the film
    hideQuestion(); delete B.dataset.ask; if (pend) { const h = homeNear(pend.lon, pend.lat); if (h) { kin = [{ h, w: '', st: pend.label }]; } else { hint(T('fNone'), 5, true); } pend = null; }
    marks(); remember(); say('film'); years(); inset(); film.play(); tell('play');
  }
  function marks() { if (!film) { return; } aim(kin); $('mine').lastChild.textContent = T(kin.length ? 'more' : 'mine'); }
  const label = k => k.st ? (k.w ? who(k.w) + ', ' : '') + k.st : who(k.w);   // painted by the film over the first house
  function hasGL() { try { return !!D.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
  let barAt = 0; const bar = (k, up) => { barAt = up || k > .03 ? Math.max(barAt, k) : k; k = barAt; $('waitbox').querySelector('u').style.transform = `scaleX(${cl(k, 0, 1)})`; };
  function fail(words) { say('wait'); bar(0); $('waitbox').querySelector('em').replaceChildren(el('p', { textContent: words }), btn(T('again'), () => open(town, Object.assign({}, fail.o, { stay: true })), 'go'), el('p'), btn(T('other'), leave)); }   // the same houses are asked for again
  async function few(t, n, me) {   // a handful of houses is no film: say so, and offer the villages of the same municipality that have more
    const V = t.of ? [] : (await villagesOf(t)).slice(0, 4); if (me !== turn) { return true; } if (n > 14 && !V.length) { return false; }
    hideQuestion(); bar(0); $('waitbox').querySelector('em').replaceChildren(el('p', { textContent: T('fewB', { a: t.name, n }) }), ...(V.length ? [el('p', { textContent: T('fewV') }), ...V.flatMap(v => [btn(v.name, () => open(v), 'go'), el('p')])] : []), btn(T('fewGo'), () => open(t, { stay: true, anyway: true })), el('p'), btn(T('other'), leave)); return true;
  }
  const villagesOf = async t => (await loadAll().catch(() => [])).filter(v => v.of === (t.of || t.id) && v.id !== t.id && v.n > 20).sort((a, b) => b.n - a.n);
  const bookOf = t => { const K = window.BOOKS || {}, i = t.of || t.id, p = i.slice(0, 2); return K[i] ? [K[i], T('book', { a: t.of ? byId.get(t.of).name : t.name })] : K[p] ? [K[p], T('bookP', { a: t.prov })] : K.es ? [K.es, T('bookE')] : null; };   // the town's own book, its province's, or the atlas of the drowned villages
  async function seeToo(me) {   // two places nearby, for the end of the film
    const V = (await villagesOf(town)).filter(v => v.n >= 40), here = t => (t.lon - town.lon) ** 2 * .58 + (t.lat - town.lat) ** 2; if (me !== turn) { return; }
    const L = (town.of ? [byId.get(town.of)] : []).concat(V.sort((a, b) => here(a) - here(b)).slice(0, 2), towns.filter(t => t !== town && t.id !== town.of && t.n >= 60 && t.lon).sort((a, b) => here(a) - here(b)).slice(0, 2)).slice(0, 2);
    $('near').hidden = !L.length; $('near').replaceChildren(el('span', { textContent: T('seeToo') }), ...L.map(t => el('button', { textContent: t.name.split('/')[0], onclick: () => open(t) })));
  }
  function home() { stopWork(); if (film) { film.close(); film = null; } memo = null; turn++; hideSheet(); hideCard(); lvl.card = lvl.sheet = 0; hideQuestion(); town = null; $('tags').replaceChildren(); $('was').hidden = true; say('home'); delete B.dataset.typing; $('q').value = ''; $('credit0').textContent = T('credit', { a: 'Catastro' }); hits(); D.title = T('h1'); hero(); }
  function hero() { if (navigator.connection && navigator.connection.saveData) { return; } const v = $('loop'); if (!v.src) { v.src = matchMedia('(min-aspect-ratio:1/1)').matches ? 'page/hero-wide.mp4' : 'page/hero.mp4'; } v.play().catch(() => null); }
  function leave() { history[over() ? 'replaceState' : 'pushState']({ home: 1 }, '', Q.get('p') || /index\.html$/.test(location.pathname) ? ROOT + 'index.html' : ROOT); home(); }
  $('back').onclick = leave;
  window.addEventListener('popstate', e => {
    if (lvl.sheet > over()) { lvl.sheet = 0; hideSheet(); } if (lvl.card > over()) { lvl.card = 0; hideCard(); if (film && film.clearPick) { film.clearPick(); } }
    const i = e.state && e.state.town; load().then(() => { if (i && town && i === town.id && B.dataset.s !== 'home') { return; } const go = t => t ? (t !== town || B.dataset.s === 'home') && open(t, { stay: true, refs: (kept().find(x => x.id === t.id) || {}).k }) : home();
      if (i && i.includes('-')) { loadAll().then(() => go(byId.get(i))); } else { go(i && byId.get(i) || !(e.state && e.state.home) && bySlug.get(location.pathname.replace(ROOT.replace(location.origin, ''), '').replace(/\/.*/, ''))); } });
  });

  // ---------- the question before the film, on the screen while the town loads
  let pend = null, skipped = false;
  function question(me, carry) {
    const box = streetBox((x, label) => { pend = { lon: x.lon, lat: x.lat, label }; chosen(label); }, carry), skip = btn(T('qSkip'), () => { skipped = true; chosen(''); });
    const chosen = label => { if (film) { begin(); } else { hideQuestion(); $('waitbox').querySelector('em').replaceChildren(label ? T('qGot', { a: label }) : T('n0')); } };
    $('who').replaceChildren(el('h2', { textContent: T('qT') }), el('p', { textContent: T('qN') }), box.inp, box.list, skip, el('p', { className: 'note', textContent: T('fNote') })); $('who').hidden = false; B.dataset.q = 1; if (carry) { box.inp.focus({ preventScroll: true }); box.draw(); }
  }
  function hideQuestion() { $('who').hidden = true; $('who').replaceChildren(); delete B.dataset.q; delete B.dataset.typed; }

  // ---------- what is on the screen during the film: the name, the year, the bar. A line under the houses only when it changes
  const undated = () => { const u = film.town.list.filter(b => !b.year).length; return u > 15 && u > film.town.list.length * .04 ? T('undated', { a: num(u) }) : ''; };   // said whenever they are on the screen in a year that may not be theirs
  const partly = () => !!(facts && town && !town.of && facts.n && film.town.list.length < facts.n * .97);   // the film shows the middle of a large municipality: its number is never given as that of the whole town
  const countLine = (n, y) => !n || !film ? '' : n >= film.town.count || y === undefined || y >= 2026 ? partly() ? T('countPart', { a: num(film.town.list.length), b: num(facts.n) }) : T('countAll', { a: num(film.town.list.length) }) : T(partly() ? 'countP' : 'count', { y: Math.min(2026, Math.floor(y)), a: num(n), b: num(film.town.count) });
  const hints = []; let hintT = 0, hintOn = false;
  function hint(words, sec, now) { if (now) { hints.length = 0; clearTimeout(hintT); hintOn = false; } hints.push([words, sec || 2]); if (!hintOn) { nextHint(); } }
  function nextHint() { const h = hints.shift(), g = $('ground'); hintOn = !!h; if (!h) { g.className = ''; return; } g.textContent = h[0]; g.className = 'on'; hintT = setTimeout(() => { g.className = ''; hintT = setTimeout(nextHint, 350); }, h[1] * 1000); }
  let shot = null, layerWas = '', partWas = '', photoSaid = false;
  function tick(s) {
    if (!film) { return; }
    st = s; const y = Math.floor(s.year); if (y !== lastTick) { lastTick = y; $('year').textContent = Math.min(2026, y); $('when').setAttribute('aria-valuetext', y <= 1900 ? T('a0') : y); }
    const c = countLine(s.count, s.year); if ($('count').textContent !== c) { $('count').textContent = c; }
    const p = s.playing ? 'play' : s.phase === 'film' && !s.ended ? 'pause' : 'end'; if (B.dataset.p !== p) { B.dataset.p = p; $('play').setAttribute('aria-label', T(p === 'play' ? 'pause' : p === 'pause' ? 'go' : 'play')); inset(); }
    const dk = s.dark > .2 ? '1' : ''; if ((B.dataset.dark || '') !== dk) { if (dk) { B.dataset.dark = 1; } else { delete B.dataset.dark; } }
    const part = s.part || ''; if (part !== partWas) { partWas = part; if (part === 'house') { const k = kinOf(s.house) || kin[0]; if (k) { hold(k); } } else if (B.dataset.hold) { delete B.dataset.hold; } if (part === 'map' && s.playing) { const u = undated(); if (u) { hint(u, 3.5, true); } }
      if (part === 'grow' && s.playing && film.plan.sparse) { const q = peopleAt(film.plan.from); if (q) { hint(T('sparse', { y: q.y, a: q.a }), 4, true); } } }
    const g = layer(s); if (g !== layerWas) { layerWas = g; if (g && !B.dataset.ask && B.dataset.s === 'film' && !['today', 'back', 'house', 'end'].includes(part)) { hint(T(g), 2); } }
    if (s.photos === 'failed' && !photoSaid) { photoSaid = true; hint(T('photosNo'), 4); } if (s.photos !== 'failed') { photoSaid = false; }
    if (D.activeElement !== $('when') || s.playing) { $('when').value = Math.round(toX(s.year) * 1000); } bars(); tags(); near();
    if (shot) { const f = shot; shot = null; f(); }
  }
  function near() { const c = film.town.cam.position, v = B.dataset.p === 'end' && Math.hypot(c.x, c.y, c.z) < film.town.R * 2.2 ? '1' : ''; if ((B.dataset.close || '') !== v) { if (v) { B.dataset.close = 1; } else { delete B.dataset.close; } inset(); } }   // close to the roofs: no line over them, and a way back to the whole town
  function layer(s) { const h = film && film.town.has || {}; if (s.layer !== undefined) { return s.layer || ''; } const y = s.year; return y > 1995 ? 'today' : y > 1955 ? (h.y56 ? 'y1956' : h.map ? 'map' : '') : y > 1919 ? (h.map ? 'map' : h.drawn ? 'drawn' : '') : h.drawn ? 'drawn' : h.map ? 'map' : ''; }
  function holdLines(k) { const q = k.h.year ? peopleAt(k.h.year) : null; return q ? T('popS', { t: councilName(), a: q.a }) : ''; }
  function hold(k) { const l = holdLines(k); if (!l) { return; } hints.length = 0; clearTimeout(hintT); hintOn = false; $('ground').textContent = l; $('ground').className = 'on big'; B.dataset.hold = 1; hintT = setTimeout(() => { $('ground').className = ''; hintT = setTimeout(nextHint, 350); }, 3400); }
  function tags() {   // whose house is whose, written over the roofs when the picture is quiet
    const box = $('tags'), quiet = film && kin.some(k => k.w || kin.length > 1) && (B.dataset.p === 'end' || ['today', 'end'].includes(st && st.part)) && !B.dataset.ask; if (!quiet) { if (box.childElementCount) { box.replaceChildren(); } return; }
    const L = Share.tags(film, kin.slice(Share.first(film, st)).map(k => ({ h: k.h, text: tagText(k) })), innerWidth, innerHeight); while (box.childElementCount > L.length) { box.lastChild.remove(); } while (box.childElementCount < L.length) { box.append(D.createElement('i')); }
    L.forEach((t, i) => { const e = box.children[i]; if (e.textContent !== t.text) { e.textContent = t.text; } e.style.transform = `translate(${t.x.toFixed(1)}px,${t.y.toFixed(1)}px) translate(-50%,-100%)`; e.style.opacity = t.off || (B.dataset.card && house === t.h) ? 0 : 1; });
  }
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'], told = b => b.mon && b.why === 'name' && b.year ? b.mon.precision : '', cent = b => { const c = Math.ceil(b.year / 100); return EN ? c + (c === 21 ? 'st' : 'th') : ROMAN[c]; };   // how closely the date of a monument is known
  const yearText = b => !b.year ? '' : told(b) === 'century' ? T('century', { c: cent(b) }) : told(b) === 'decade' ? T('ya', { y: b.year }) : told(b) ? String(b.year) : b.year === 1900 ? T('y0') : b.year < 1900 || b.year % 10 === 0 ? T('ya', { y: b.year }) : String(b.year), tagText = k => who(k.w) + (k.h.year ? ', ' + yearText(k.h) : '');
  function ended() { B.dataset.p = 'end'; if (quietEnd) { quietEnd = false; inset(); work(); return; } tell('win'); if (kin.length && !B.dataset.card) { show(kin[0].h, given ? kin.length > 1 ? T('sentN', { a: kin.length }) : T('sent') : ''); } inset(); work(); }
  function inset() { if (film && film.setInset) { requestAnimationFrame(() => { if (!film) { return; } const wide = innerWidth > innerHeight, b = $('bottom').getBoundingClientRect(), top = $(B.dataset.card || B.dataset.p === 'play' ? 'year' : 'count').getBoundingClientRect().bottom; if (B.dataset.ask) { film.setInset(wide ? 0 : $('name').getBoundingClientRect().bottom, wide ? 0 : innerHeight - $('who').getBoundingClientRect().top, 0); return; } film.setInset(wide ? 0 : top, wide ? (B.dataset.p === 'end' && !B.dataset.card ? innerHeight * .09 : 0) : Math.max(0, innerHeight - (B.dataset.p === 'play' ? $('line').getBoundingClientRect().top : b.top)), 0); }); } }
  $('play').onclick = () => { if (!film) { return; } wake(); if (B.dataset.p === 'play') { film.pause(); } else { closeCard(); if (B.dataset.p === 'pause') { film.resume(); } else { marks(); film.play(); } } };
  $('when').oninput = () => { if (film) { wake(); film.setYear(toYear(Number($('when').value) / 1000)); } };
  $('snd').onclick = () => { if (!film || !film.sound) { return; } const on = !B.dataset.snd; film.sound(on); if (on) { B.dataset.snd = 1; } else { delete B.dataset.snd; } sndName(); };
  const sndName = () => $('snd').setAttribute('aria-label', T(B.dataset.snd ? 'sndOff' : 'sndOn')); sndName();
  addEventListener('resize', () => { hist = null; years(); inset(); });
  D.addEventListener('visibilitychange', () => { if (D.hidden && film && B.dataset.p === 'play') { film.pause(); } });

  // the bar of years: how many of today's buildings are from each year. Everything up to 1900 is one wide bar at the start
  const FIRST = .13, toX = y => y < 1901 ? cl(y - 1900, 0, 1) * FIRST : FIRST + (Math.min(2027, y) - 1901) / 126 * (1 - FIRST), toYear = x => x < FIRST ? 1900.95 : Math.min(2026.95, 1901 + (x - FIRST) / (1 - FIRST) * 126);
  function years() { if (!film) { return; } const n = new Array(127).fill(0); for (const b of film.town.list) { if (b.year && b.year < 2027) { n[Math.max(0, b.year - 1900)]++; } } const top = Math.sqrt(Math.max(1, ...n)); hist = { v: n.map(x => x ? .12 + .88 * Math.sqrt(x) / top : 0), at: -1 }; bars(); }
  function bars() {
    if (!hist || !st) { return; } const c = $('hist'), r = Math.min(3, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w || !h) { return; } const x1 = toX(st.year) * w; if (Math.abs(x1 - hist.at) < .4 && hist.h === h) { return; } hist.at = x1; hist.h = h;
    if (c.width !== Math.round(w * r) || c.height !== Math.round(h * r)) { c.width = Math.round(w * r); c.height = Math.round(h * r); } const g = c.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); const names = h > 34, H = names ? h - 15 : h - 2, s = w * (1 - FIRST) / 126, f = w * FIRST;
    for (let i = 0; i < 127; i++) { const k = Math.max(1.5, hist.v[i] * (H - 2)), x = i ? f + (i - 1) * s : 0; g.fillStyle = (i ? x + s / 2 : f * .6) <= x1 ? '#b8501c' : '#dcc594'; g.fillRect(x, H - k, i ? Math.max(1, s - .5) : f - 5, k); }
    if (names) { g.fillStyle = '#4a2f20'; g.font = '500 11px Fredoka'; g.textAlign = 'left'; g.fillText(EN ? 'to 1900' : 'hasta 1900', 0, h - 1); g.textAlign = 'center'; for (const y of w > 230 ? [1950, 2000] : [2000]) { g.fillText(y, toX(y + .5) * w, h - 1); } }
    g.fillStyle = '#5b3520'; g.beginPath(); g.roundRect(cl(x1 - 2, 0, w - 4), 0, 4, H + 2, 2); g.fill();
  }
  // while it loads: when the buildings of the film were made. make_pages.py writes the same list into the page of each town
  function ages(all) {
    const c = TownData.centre(all), kx = Math.cos(c.lat * Math.PI / 180) * 111320, R = cl(c.R || 400, 200, 1500), n = new Array(7).fill(0); for (const b of all) { if (b.floors !== 0 && Math.hypot((b.lon - c.lon) * kx, (b.lat - c.lat) * 110574) < R - 10) { n[!b.year ? 6 : b.year <= 1900 ? 0 : b.year > 2000 ? 5 : Math.ceil((b.year - 1900) / 25)]++; } }
    const top = Math.max(1, ...n), names = [T('a0'), '1901–1925', '1926–1950', '1951–1975', '1976–2000', '2001–2026', T('aX')]; $('ages').replaceChildren(el('p', { textContent: T('agesT') }), el('ol', {}, ...n.map((v, i) => { if (i === 6 && !v) { return null; } const e = el('i', {}); e.style.width = `${(v / top * 100).toFixed(1)}%`; return el('li', {}, el('span', { textContent: names[i] }), el('div', {}, e), el('b', { textContent: num(v) })); })));
  }

  // ---------- a tap on the town: go near, then tell
  let finger = [0, 0], touched = 0, quietEnd = false;
  const wake = more => { touched = Math.max(touched, performance.now() + (more || 0)); if (job.run && !job.rest) { job.rest = true; if (film && !$('still').hidden) { film.live(); remark(); shot = () => { $('still').hidden = true; }; } } };   // the finger comes first: the work behind stops at once
  D.addEventListener('pointerdown', e => { if (!e.target.closest || !e.target.closest('#sheet,#shade')) { finger = [e.clientX, e.clientY]; wake(); } }, true); D.addEventListener('wheel', e => { if (!e.target.closest('#sheet')) { wake(); } }, { capture: true, passive: true });
  function around() {   // the building within a finger's width of the tap
    const t = film.town, r = (film.canvas || $('c')).getBoundingClientRect(), p = t.floor((finger[0] - r.left) / r.width * 2 - 1, 1 - (finger[1] - r.top) / r.height * 2); if (!p) { return null; }
    const c = t.centre, d = Math.hypot(t.cam.position.x - p[0], t.cam.position.y - t.ground(p[0], p[1]), t.cam.position.z - p[1]); return t.near(c.lon + p[0] / t.X(c.lon + 1), c.lat + p[1] / t.Z(c.lat + 1), Math.max(8, 26 * .65 * d / r.height));
  }
  function picked(b) { const h = b || around(); if (h) { goNear(h); } else if (B.dataset.card) { closeCard(); film.clearPick(); } else { hint(T('fTapHint'), 2.2, true); } }
  function goNear(b, note) {
    house = b; const c = film.town.cam.position, d = Math.hypot(c.x - b.x, c.y - b.y, c.z - b.z), want = cl(b.rad * 5 + b.h * 3 + 70, 90, 420), me = turn; if (d < want * 1.9) { film.mark(b); show(b, note); return; }
    hideCard(); down('card', true); wake(2600); film.goTo(b, { fly: true }); setTimeout(() => { if (me === turn && film && house === b && B.dataset.p !== 'play') { show(b, note); } }, 1500);
  }
  // for an address: the nearest building with homes in it, not the shed beside it
  function away(b, x, z) { let best = 1e9; for (const p of b.rings) { const r = p[0]; let k = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) { k = !k; } const dx = r[j] - r[i], dz = r[j + 1] - r[i + 1], u = cl(((x - r[i]) * dx + (z - r[i + 1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); best = Math.min(best, Math.hypot(r[i] + dx * u - x, r[i + 1] + dz * u - z)); } if (k) { return 0; } } return best; }
  function homeNear(lon, lat) { const t = film.town, x = t.X(lon), z = t.Z(lat), find = (ok, far) => { let best = null, d = far; for (const b of t.list) { if (!ok(b) || Math.hypot(b.x - x, b.z - z) > d + b.rad) { continue; } const v = away(b, x, z); if (v < d) { d = v; best = b; } } return best; }; return find(b => b.homes > 0, 32) || find(b => b.use === '1_residential', 32) || find(() => true, 40); }

  // ---------- the card of a building
  const noun = b => T(b.mark === 'c' ? 'nChurch' : b.mark === 'k' ? 'nCastle' : b.mark === 'b' ? 'nRing' : b.mark === 'a' ? 'nHall' : b.homes > 2 ? 'nBuild' : b.homes > 0 ? 'nHouse' : b.use === '3_industrial' ? 'nShed' : 'nBuild');
  const titleOf = b => b.name || b.mon && b.mon.name || noun(b), house1 = b => !b.mark && b.homes > 0;
  const itIs = b => told(b) === 'century' ? T('isC', { n: noun(b), c: cent(b) }) : b.year ? T('is', { n: noun(b), y: yearText(b) }) : T(b.reg ? 'unsure' : 'noYear');
  const special = b => !!(b.why || b.yearDoubt || b.mon);   // the date needs a word more than the year
  const dateLine = b => { try { const l = special(b) && TownData.dateLine && everything && TownData.dateLine(b, everything); return l ? l[LG] || '' : ''; } catch (e) { return ''; } };
  const councilName = () => (town.of ? byId.get(town.of) : town).name;
  function popOf() { const p = facts && (facts.popWhole || facts.pop); return p ? p.map(a => [Number(a[0]), Number(a[1])]).filter(a => a[0] >= (!facts.popWhole && facts.comparableSince || 1857) && a[1]) : []; }
  function peopleAt(y) {   // the census of that year, or between the two censuses around it, said as «unas 330»
    const P = popOf(); if (!P.length || y >= 2026) { return null; } y = Math.max(P[0][0], y); const e = P.find(p => p[0] === y); if (e) { return { y, a: num(e[1]) }; } const i = P.findIndex(p => p[0] > y); if (i < 1 || P[i][0] - P[i - 1][0] > 20) { return null; }
    const v = P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (y - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), r = v < 200 ? 10 : v < 2000 ? 10 : v < 20000 ? 100 : 1000; return { y, a: T('some', { a: num(Math.max(1, Math.round(v / r)) * r) }) };
  }
  function people(y) { const q = y && peopleAt(y), P = popOf(); return q ? T('pop', { y: q.y, a: q.a, t: councilName(), b: num(P[P.length - 1][1]) }) : ''; }
  function strong(b) { const l = dateLine(b); if (l) { return l; } const p = people(b.year); if (p) { return p; } return older(b); }
  function older(b) { const n = b.year ? film.town.list.filter(x => x.year && x.year <= b.year).length : 0; return n && n <= 50 && n <= film.town.count * .1 ? T('oldest', { a: num(n), b: num(film.town.count) }) : ''; }
  function details(b) {
    const l = film.town.list, out = [[b.name || b.mon && b.mon.name, (USE[b.use] || [])[EN ? 1 : 0], b.homes > 1 ? T('homes', { a: num(b.homes) }) : '', b.floors > 1 && b.guess === false ? T('floors', { a: b.floors }) : '', b.ruin ? T('ruin') : ''].filter(Boolean).join(' · '), older(b), people(b.year)];
    if (b.year) { const upTo = l.filter(x => x.year && x.year <= b.year).length, same = l.filter(x => x.year === b.year).length; if (b.year > 1900) { if (upTo - same) { out.push(T('then', { a: num(upTo - same), b: num(film.town.count) })); } out.push(same > 1 ? T('same', { a: num(same) }) : T('sameOne')); if (b.year % 10 === 0 && !special(b)) { out.push(T('roundNote')); } } } return out.filter(x => x && x !== strong(b));
  }
  const giant = b => new URL('../teselo/gigante/?c=p' + town.id + (EN ? '&lang=en' : '') + (b ? '#casa=' + b.ref : ''), ROOT).href;
  function show(b, note) {
    if (!b) { closeCard(); return; } house = b; const k = kinOf(b), again = () => show(b, note), l = k && k.st && !note ? k.st : note;
    const more = el('details', {}, el('summary', { textContent: T('details') }), ...details(b).map(t => el('p', { textContent: t })), b.year > 1901 && btn(T('seeYear', { a: b.year }), () => { wake(); film.setYear(b.year + .85); }), k && btn(T('drop'), () => { kin = kin.filter(x => x !== k); marks(); remember(); again(); })); more.ontoggle = inset;
    const sel = k && el('select', { ariaLabel: T('whose'), onchange: () => { k.w = sel.value; marks(); film.mark(b); remember(); tags(); again(); } }, ...WHO.map(w => el('option', { value: w, textContent: who(w), selected: w === k.w })));
    const two = el('div', { className: 'two' }, !k && b.mark ? null : k ? btn(T(given ? 'add' : 'more'), findSheet, given ? 'go' : '') : btn(T('keep'), () => { kin.push({ h: b, w: '', st: '' }); marks(); if (film.mark) { film.mark(b); } remember(); again(); }), btn(T(k || !house1(b) ? 'send' : 'sendOne'), () => sendSheet(k ? null : b), given && k ? '' : 'go'));
    $('card').replaceChildren(...[l && el('small', { textContent: l }), el('b', { textContent: itIs(b) }), strong(b) && el('p', { textContent: strong(b) }), sel && el('label', { className: 'whose' }, el('span', { textContent: T('whose') }), sel), two, more, el('button', { className: 'ic x', ariaLabel: T('close'), innerHTML: $('close').innerHTML, onclick: () => { closeCard(); film.clearPick(); } })].filter(Boolean)); $('card').hidden = false; B.dataset.card = 1; up('card'); inset(); tags();
  }
  const aim = l => { film.setHomes(l.map(x => x.h)); film.setEnd(l.length ? l[0].h : null, l.length ? { street: label(l[0]) } : undefined); };   // which houses the film goes to
  const remark = () => { if (film) { aim(kin); if (B.dataset.card && film.mark) { film.mark(house); } } };
  function hideCard() { if (B.dataset.card) { $('card').hidden = true; delete B.dataset.card; inset(); } }
  function closeCard() { if (B.dataset.card) { hideCard(); down('card'); } }

  // ---------- sheets
  let from = null, sending = null;
  function sheet(...kids) { from = from || D.activeElement; if (film && B.dataset.p === 'play') { film.pause(); } $('body').className = ''; $('body').replaceChildren(...kids.filter(Boolean)); $('sheet').hidden = $('shade').hidden = false; $('body').scrollTop = 0; up('sheet'); }
  function hideSheet() { sending = null; if ($('sheet').hidden) { return; } $('sheet').hidden = $('shade').hidden = true; $('body').replaceChildren(); if (from && from.focus) { from.focus({ preventScroll: true }); } from = null; }
  function shut(quiet) { if (!$('sheet').hidden) { hideSheet(); down('sheet', quiet === true); } }
  $('close').onclick = $('shade').onclick = () => shut(); addEventListener('keydown', e => { if (e.key === 'Escape') { shut(); } });

  // ---------- find a house. The page asks for every street number inside the circle at once, so nobody learns which one you look for
  const SMALL = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'e', 'i', 'da', 'do', 'dos', 'das', 'les', 'els', 'dels']);
  function streetName(s) {
    s = s.split(' / ')[0].replace(/^[^,]*,\s*(?=CALLEJ|CAMI|CARRE|AVEN)/, '').trim(); const m = s.match(/^(\S+) (.*?) (DE LA|DE LAS|DE LOS|DEL|DE|LA|LAS|LOS|EL|DA|DO)$/); if (m) { s = `${m[1]} ${m[3]} ${m[2]}`; }
    s = s.replace(/^(CALLE|CARRER) (?=(TRAVESIA|CUESTA|CARRETERA|CAMINO|AVENIDA|PLAZA|PASEO|RONDA|PASAJE|CALLEJON|URBANIZACION|TRAVESSIA|AVINGUDA|PASSEIG) \S)/, '');
    return s.toLowerCase().split(' ').map((w, i) => i && SMALL.has(w) ? w : w.replace(/^([^a-zà-ÿ]*)([a-zà-ÿ])/, (x, a, b) => a + b.toUpperCase()).replace(/^([DL]['’])([a-zà-ÿ])/, (x, a, b) => a + b.toUpperCase())).join(' ');
  }
  const ACC = {}; 'Urbanización Diputación Clérigos Travesía María José García Martín Ángel Ángeles Jesús Ramón Joaquín Sebastián Fermín Agustín Concepción Asunción Constitución Estación León Cádiz Córdoba Málaga Almería Jaén Cáceres Ávila Aragón América Méjico México López Pérez Gómez González Rodríguez Fernández Hernández Martínez Sánchez Jiménez Ramírez Álvarez Vázquez Domínguez Díaz Galdós Bécquer Velázquez Dalí Núñez Pío Río Jardín Andalucía Oceanía África Colón Hernán Guzmán Belén Sofía Lucía Andrés Nicolás Tomás Rubén Darío Calderón Gutiérrez Marqués Unión Matías Valentín Óscar Víctor Mónica Verónica Inés César Julián Capitán Gaudí Muñoz Ibáñez Perú Panamá Japón Abadía Callejón Iglesia Panteón Ramírez Suárez Juárez Benítez Ordóñez Ibáñez Cánovas Adrián Simón Moisés Verdún Peñón Pelícano Balcón Rincón Mesón Molinó Castellón Sagasta Almirante Teófilo Félix Héroes Mártires Músico Médico Público Católicos Católica Eléctrica Fábrica Mirador Pérgola Trébol Júpiter Miércoles Románica Gótica Clavería Tenerías Herrería Judería Alfarería Zapatería Pescadería Carnicería Artillería Infantería Compañía Alegría Ría Vía Bahía Guardería Economía Poesía'.split(' ').forEach(w => { ACC[plain(w)] = w; });
  const spanish = () => !/^(01|03|07|08|12|15|17|20|25|27|31|32|36|43|46|48)/.test(town.id), accents = s => spanish() ? s.split(' ').map(w => ACC[w.toLowerCase()] ? (/^[a-z]/.test(w) ? ACC[w.toLowerCase()].toLowerCase() : ACC[w.toLowerCase()]) : w).join(' ') : s;
  function getStreets() { if (streets) { return Promise.resolve(streets); } return streetsP || (streetsP = readStreets(turn).catch(e => { streetsP = null; throw e; })); }
  async function readStreets(me) {
    const stop = new AbortController(), clock = setTimeout(() => stop.abort(), 10000); try {
      const all = everything || await Promise.race([TownData.buildings(town.id), wait(9000).then(() => { throw new Error('slow'); })]), c = TownData.centre(all), R = film ? film.town.R : cl(c.R || 400, 200, 1500), dy = R / 110574, dx = R / (111320 * Math.cos(c.lat * Math.PI / 180)), M = new Map(); let from = 0;
      for (;;) {
        const r = await fetch(`https://api-features.idee.es/collections/address/items?f=csv&limit=10000&offset=${from}&bbox=${(c.lon - dx).toFixed(5)},${(c.lat - dy).toFixed(5)},${(c.lon + dx).toFixed(5)},${(c.lat + dy).toFixed(5)}&properties=component_ThoroughfareName,locator_designator_addressNumber,locator_designator_addressNumberExtension`, { signal: stop.signal }); if (!r.ok) { throw new Error('streets ' + r.status); }
        const L = (await r.text()).replace(/^\uFEFF/, '').trim().split(/\r?\n/), H = L[0].split(','), ix = ['x', 'y', 'component_ThoroughfareName', 'locator_designator_addressNumber', 'locator_designator_addressNumberExtension'].map(k => H.indexOf(k));
        for (let i = 1; i < L.length; i++) { const v = (L[i].match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map(x => x.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')), raw = v[ix[2]], lon = Number(v[ix[0]]), lat = Number(v[ix[1]]); if (!raw || Math.hypot((lon - c.lon) / dx, (lat - c.lat) / dy) > 1) { continue; } let s = M.get(raw); if (!s) { const name = accents(streetName(raw)); M.set(raw, s = { name, key: plain(raw + ' ' + name), snd: sound(raw), nums: [] }); } if (v[ix[3]] && v[ix[3]] !== '0') { s.nums.push({ n: parseInt(v[ix[3]], 10), t: v[ix[3]] + (v[ix[4]] ? ' ' + v[ix[4]] : ''), lon, lat }); } }
        if (L.length < 10001 || from >= 30000) { break; } from += 10000;
      }
      if (me !== turn) { throw new Error('other town'); } for (const s of M.values()) { s.nums.sort((a, b) => a.n - b.n || a.t.localeCompare(b.t)); } streets = [...M.values()].filter(s => s.nums.length); return streets;
    } finally { clearTimeout(clock); }
  }
  const KINDS = /\b(calle|c|cl|avenida|avda|av|plaza|pl|pza|paseo|carrer|rua|kalea|travesia|camino|carretera|ctra|de|del|la|las|los|el|numero|num|n)\b/g;
  function findStreet(q) {
    const nm = q.match(/(?:^|[\s,ºn.])(\d{1,4})\s*([a-z])?\s*$/i), text = nm ? q.slice(0, nm.index) : q, all = plain(text), k = (all.replace(KINDS, ' ').replace(/ +/g, ' ').trim() || all).split(' ').filter(Boolean), n = nm ? Number(nm[1]) : 0; if (!k.length) { return { l: [], n }; } const out = [];
    for (const s of streets) { const ws = s.key.split(' '), wz = s.snd.split(' '); let sc = 0; for (const w of k) { const z = sound(w); let b = ws.some(x => x === w) ? 0 : ws.some(x => x.startsWith(w)) ? .5 : wz.some(x => x.startsWith(z)) ? .8 : 9; if (b > 5 && z.length > 3) { const d = Math.min(...wz.map(x => off(z, x, 1))); b = d < 50 ? 2 + d : 9; } sc += b; } if (sc < 5 * Math.max(1, k.length * .6) && sc < 9) { out.push([sc + ws.length * .02 - (all && s.key.includes(all) ? .4 : 0) + (n && !s.nums.some(x => x.n === n) ? .3 : 0), s]); } }
    out.sort((a, b) => a[0] - b[0]); return { l: out.slice(0, 12).map(x => x[1]), n };
  }
  function alike(q) {   // when no street answers: the ones whose name shares most pairs of letters
    const pairs = s => { const o = new Set(); for (const w of s.split(' ')) { for (let i = 0; i < w.length - 1; i++) { o.add(w.slice(i, i + 2)); } } return o; }, k = pairs(sound(plain(q).replace(KINDS, ' ').replace(/\d+/g, ' '))); if (!k.size) { return []; }
    return streets.map(s => { const p = pairs(sound(s.key.replace(KINDS, ' '))); let n = 0; for (const x of k) { n += p.has(x) ? 1 : 0; } return [2 * n / (k.size + p.size), s]; }).filter(x => x[0] > .42).sort((a, b) => b[0] - a[0]).slice(0, 3).map(x => x[1]);
  }
  function streetBox(done, carry) {   // the field and its answers, used by the question and by «Buscar mi casa»
    const list = el('div', { className: 'streets' }), inp = el('input', { className: 'addr', autocomplete: 'off', placeholder: T('fPh'), ariaLabel: T('fPh'), value: carry || '', enterKeyHint: 'search' }); inp.spellcheck = false; let bad = false;
    const pick = (s, x) => done(x, s.name + ' ' + x.t), row = (s, n) => { const x = n && s.nums.find(v => v.n === n); return el('button', { className: 'hit', onclick: () => x ? pick(s, x) : nums(s) }, el('b', { textContent: s.name + (x ? ' ' + x.t : '') })); };
    const nums = s => { inp.value = s.name + ' '; list.replaceChildren(el('p', { textContent: `${s.name}. ${T('fNums')}` }), el('div', { className: 'nums' }, ...s.nums.map(x => el('button', { textContent: x.t, onclick: () => pick(s, x) })))); };
    async function none() {
      const v = inp.value, like = alike(v), V = (await villagesOf(town)).slice(0, 5), up1 = town.of ? [byId.get(town.of)] : []; if (inp.value !== v) { return; }
      const { n } = findStreet(v); list.replaceChildren(el('p', { textContent: T('fNone') }), ...(like.length ? [el('p', { textContent: T('fLike') }), ...like.map(s => row(s, n))] : []), ...(V.length || up1.length ? [el('p', { textContent: T('fElse') }), el('div', { className: 'chips' }, ...up1.concat(V).map(t => el('button', { textContent: t.name, onclick: () => open(t, { carry: v }) })))] : []));
    }
    const draw = () => {
      if (bad) { list.replaceChildren(el('p', { textContent: T('fErr') })); return; } if (!streets) { list.replaceChildren(el('p', { textContent: T('fLoad') })); return; }
      if (!inp.value.trim()) { const m = [...streets].sort((a, b) => b.nums.length - a.nums.length)[0]; list.replaceChildren(el('p', { textContent: m ? T('fHow', { a: m.name + ' ' + (m.nums.find(x => x.n > 4 && x.t === String(x.n)) || m.nums[0]).t }) : T('fNone') })); return; }
      const { l, n } = findStreet(inp.value); if (l.length) { list.replaceChildren(...l.map(s => row(s, n))); } else { none(); }
    };
    const ask = () => { B.dataset.typed = 1; bad = false; draw(); getStreets().then(draw, e => { if (e.message !== 'other town') { bad = true; draw(); } }); };
    inp.oninput = draw; inp.onfocus = () => { if (!streets) { ask(); } else { B.dataset.typed = 1; draw(); } }; inp.onkeydown = e => { if (e.key === 'Enter') { const b = list.querySelector('button.hit,.nums button'); if (b) { b.click(); } } }; return { inp, list, draw };
  }
  function goHouse(h, note, label, keep) { shut(true); if (keep && !kinOf(h)) { kin.push({ h, w: '', st: label || '' }); given = false; marks(); remember(); } house = h; wake(2600); if (B.dataset.p !== 'end' && film.skip) { quietEnd = true; film.skip(); } film.goTo(h, { fly: true }); const me = turn; setTimeout(() => { if (me === turn && film && house === h) { show(h, note); } }, 1500); }
  function findSheet() {
    const msg = el('p', { className: 'note', textContent: T('fNote') }), box = streetBox((x, label) => { const h = homeNear(x.lon, x.lat); if (h) { goHouse(h, T('near', { a: label }), label, true); } else { box.list.replaceChildren(el('p', { textContent: T('fNone') })); } });
    const gps = btn(T('fGps'), () => {
      msg.textContent = T('gpsWait'); if (!navigator.geolocation) { msg.textContent = T('gpsNo'); return; }
      navigator.geolocation.getCurrentPosition(p => { if (!film || $('sheet').hidden) { return; } const { longitude: o, latitude: a, accuracy: r } = p.coords, c = film.town.centre, km = Math.hypot((o - c.lon) * 111.32 * Math.cos(a * Math.PI / 180), (a - c.lat) * 110.57); if (km > 5) { msg.textContent = T('gpsFar', { a: num(km) }); return; } const h = homeNear(o, a); if (!h) { msg.textContent = T('gpsOut'); return; } goHouse(h, T('gpsRough', { a: num(Math.max(5, r)) }), '', true); }, () => { msg.textContent = T('gpsNo'); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 });
    }), tap = btn(T('fTap'), () => { shut(true); hideCard(); down('card'); wake(); if (B.dataset.p !== 'end') { quietEnd = true; film.skip(); } hint(T('fTapHint'), 4, true); });
    sheet(el('h2', { textContent: T('fTitle') }), box.inp, box.list, el('div', { className: 'col' }, gps, tap), msg); box.inp.focus({ preventScroll: true });
  }
  $('mine').onclick = findSheet; $('whole').textContent = T('whole'); $('whole').onclick = () => { wake(2000); film.whole(); };

  // ---------- send it. The pictures and the video are made quietly while the ending is on the screen; a finger on the town stops the work and it goes on afterwards
  const job = { key: '', card: null, video: null, pct: 0, bad: false, run: false, rest: false, off: null, t0: 0 };
  const chosen = () => sending ? sending.houses() : kin;   // what the video will show: the houses of the family, or the one house being sent
  const keyOf = l => town.id + '#' + text(l);
  const b1name = b => titleOf(b) === noun(b) ? T('ofTown', { n: noun(b), t: town.name }) : titleOf(b);
  function info() {
    const l = chosen(), one = l.length === 1 && l[0]; return { name: place(town), prov: under(town), undated: undated(), url: HOME.replace('https://', '') + town.slug, en: EN, credit: `${register(town)} · CC BY 4.0 scne.es, IGN · © OpenStreetMap`, count: countLine, houses: l.map(k => ({ h: k.h, text: tagText(k) })), house: l.length ? l[0].h : null, first: l.length ? label(l[0]) : '',
      line: one ? one.h.year ? itIs(one.h) : b1name(one.h) : l.length ? T('famN', { a: l.length }) : '', hold: l.length ? holdLines(l[0]) : '' };
  }
  function message() { const l = chosen(), a = place(town), h = l[0] && l[0].h; return !l.length ? T('msg', { a }) : l.length > 1 ? T('msgN', { a, n: l.length }) : h.year ? T('msg1', { a, n: noun(h), y: (EN ? 'from ' : told(h) === 'century' ? 'del ' : 'de ') + yearText(h) }) : T('msg0', { a }); }
  function stopWork() { if (job.off) { job.off.off = true; } job.off = null; job.key = ''; job.card = job.video = null; job.pct = 0; job.bad = false; $('still').hidden = true; }
  const quietNow = () => film && !D.hidden && !job.rest && (B.dataset.p === 'end' || sending);
  async function settled(me) { while (me === turn && film) { if (performance.now() - touched > (sending ? -2600 : 1600) && !D.hidden && (B.dataset.p === 'end' || sending)) { job.rest = false; return true; } await wait(150); } return false; }
  const freeze = () => new Promise(ok => {   // a still copy lies over the canvas while the canvas draws other pictures
    const s = $('still'), done = () => { clearTimeout(z); ok(); }, z = setTimeout(() => { shot = null; ok(); }, 700); shot = () => { const c = film.canvas || $('c'); s.width = c.width; s.height = c.height; s.getContext('2d').drawImage(c, 0, 0); s.hidden = false; done(); }; film.live(); remark();
  });
  const thaw = () => new Promise(ok => { if (!film) { $('still').hidden = true; ok(); return; } const z = setTimeout(() => { shot = null; $('still').hidden = true; ok(); }, 700); shot = () => { clearTimeout(z); $('still').hidden = true; ok(); }; film.live(); remark(); });
  async function work() {
    if (job.run || !film || !window.Share) { return; } const me = turn; job.run = true;
    try {
      await wait(500);
      while (me === turn && film) {
        const l = chosen(), key = keyOf(l); if (job.key !== key) { Object.assign(job, { key, card: null, video: null, pct: 0, bad: false }); } const can = Share.canVideo() && !((navigator.deviceMemory || 8) < 2 && !sending); if (job.card && (job.video || job.bad || !can)) { break; }
        if (!quietNow() && !await settled(me)) { break; } if (me !== turn) { break; } const I = info(); await freeze(); if (me !== turn) { break; } aim(l);
        if (!job.card) { const wideWas = innerWidth > 1099 && innerWidth > innerHeight && !kin.length; const r = await Share.card(film, I, wideWas).catch(e => { console.warn(e); return null; }); if (me !== turn) { break; } if (job.key === key) { job.card = r && r.blob || 'none'; if (r && r.was) { wasPicture(r.was, r.year); } } sendDraw(); await thaw(); continue; }
        const off = job.off = { off: false, busy: () => job.rest, gate: async () => { if (job.key !== key || keyOf(chosen()) !== key) { off.off = true; return; } if (job.rest || D.hidden) { await thaw(); if (await settled(me)) { await freeze(); aim(l); } else { off.off = true; } } } }; job.t0 = performance.now();
        try { const r = await Share.video(film, I, null, off, k => { job.pct = k; sendDraw(); }); if (r && !off.off && job.key === key) { job.video = r; } } catch (e) { console.warn(e); if (me === turn && !off.off) { job.bad = true; } } if (me !== turn || !film) { break; } job.off = null; await thaw(); sendDraw();
      }
    } finally { job.run = false; if (me === turn && film) { sendDraw(); } else if (film && B.dataset.p === 'end') { work(); } }
  }
  function wasPicture(cv, y) { $('was').replaceChildren(cv, el('figcaption', { textContent: T('was', { y }) })); $('was').hidden = false; }

  function sendSheet(b) {   // b: only this house, not one of the family. null: the houses of the family, or none
    const mine = b ? [{ h: b, w: '', st: titleOf(b) }] : kin, mark = el('input', { type: 'checkbox', checked: true, onchange: () => { s.note.textContent = T(mine.length > 1 ? 'sHousesNote' : 'sHouseNote'); if (job.off) { job.off.off = true; } sendDraw(); work(); } }), name = place(town);
    const s = { houses: () => mark.checked ? mine : [], shown: null, pic: el('div', { id: 'prev' }, el('p', { textContent: T('pic') })), say: el('p', { className: 'note' }), bar: el('u'), note: el('p', { className: 'note', textContent: mine.length ? T(mine.length > 1 ? 'sHousesNote' : 'sHouseNote') : '' }), go: btn('', null, 'go'), save: btn(T('save'), null), copy: btn(T('link'), null), msg: el('p', { className: 'note' }) };
    s.pct = el('div', { className: 'bar' }, s.bar); const g = town && el('a', { className: 'giant', href: giant(b || (kin[0] || {}).h), target: '_blank', rel: 'noopener', onclick: () => tell('install') }, el('video', { src: 'page/giant.mp4', muted: true, loop: true, autoplay: true, playsInline: true, onerror: e => e.target.remove() }), el('span', { textContent: T('giant', { a: town.name }) }));
    s.copy.onclick = async () => { const u = link(s.houses()); try { await navigator.clipboard.writeText(message() + ' ' + u); s.msg.textContent = T('copied'); tell('share'); } catch (e) { s.msg.textContent = u; } };
    sheet(el('h2', { textContent: T('sTitle', { a: name }) }), mine.length && el('label', { className: 'tick' }, mark, el('span', { textContent: mine.length > 1 ? T('sHouses', { a: mine.length }) : T(house1(mine[0].h) ? 'sHouse' : 'sBuild') })), mine.length && s.note, s.pic, s.go, s.pct, s.say, el('div', { className: 'two' }, s.save, s.copy), s.msg, g); $('body').className = 'send'; sending = s; sendDraw(); if (!job.run) { work(); }
  }
  function sendDraw() {   // the best that is ready goes on the big button
    const s = sending; if (!s || !town) { return; } const fits = job.key === keyOf(s.houses()), v = fits && job.video, c = fits && job.card && job.card !== 'none' && job.card, blob = v ? v.blob : c, ext = v ? v.ext : 'jpg', can = window.Share && Share.canVideo(), words = message() + ' ' + link(s.houses());
    if (s.shown !== blob) {
      if (s.url) { URL.revokeObjectURL(s.url); s.url = ''; } s.shown = blob; if (blob) { s.url = URL.createObjectURL(blob); s.file = window.lastFile = new File([blob], `${town.slug}.${ext}`, { type: blob.type.split(';')[0] }); { const url = s.url, put = x => { if (s.url === url) { s.pic.replaceChildren(x); } }; if (v) { const x = el('video', { src: url, playsInline: true, loop: true, muted: true, onloadeddata: () => { put(x); x.play().catch(() => null); }, onclick: () => { if (x.paused) { x.play(); } else { x.pause(); } } }); x.load(); } else { put(el('img', { src: url, alt: '' })); } } } else { s.file = null; s.pic.replaceChildren(el('p', { textContent: T('pic') })); }
    }
    const able = !!(s.file && navigator.canShare && navigator.canShare({ files: [s.file] })), save = () => { const a = el('a', { href: s.url, download: s.file.name }); a.click(); s.msg.textContent = T('saved'); tell('share'); };
    s.go.textContent = T(!blob ? 'goL' : able ? v ? 'goV' : 'goP' : v ? 'svV' : 'svP'); s.save.hidden = !blob || !able; s.save.onclick = save; s.copy.parentNode.style.gridTemplateColumns = s.save.hidden ? '1fr' : '';
    s.go.onclick = blob ? able ? () => navigator.share({ files: [s.file], text: words }).then(() => tell('share')).catch(() => null) : save : () => navigator.share ? navigator.share({ title: town.name, text: message(), url: link(s.houses()) }).then(() => tell('share')).catch(() => null) : s.copy.onclick();
    const busy = can && !v && !(fits && job.bad); s.pct.hidden = !busy; const k = fits ? job.pct : 0; s.bar.style.transform = `scaleX(${k})`; const sec = (performance.now() - job.t0) / 1000;
    s.say.textContent = v ? T('done', { a: Share.seconds }) : fits && job.bad ? T('failed') : !can ? T('noVideo') : T('making', { a: Math.round(k * 100) }) + (k > .12 && !job.rest ? ', ' + T('left', { a: Math.max(1, Math.ceil(sec / k - sec)) }) : '');
  }
  $('send').onclick = () => sendSheet(null);

  // ---------- facts and sources
  const figures = t => (t.match(/\d{1,3}(?:[.,]\d{3})+|\d+/g) || []).filter(x => /[.,]/.test(x) || (Number(x) >= 100 && !(x.length === 4 && x >= '1500' && x < '2100')));
  function once(l) { const had = new Set(); return l.filter(t => { const n = figures(t); if (n.some(x => had.has(x))) { return false; } n.forEach(x => had.add(x)); return true; }); }   // a sentence whose number was already given says nothing new
  function infoSheet() {
    const f = [], a = D.querySelector('article.about'), l = town && facts && facts.lines ? once(facts.lines[LG] || []) : [];
    if (town) { f.push(el('h2', { textContent: town.name })); if (a && !town.of && a.dataset.id === town.id) { const c = a.cloneNode(true); c.querySelectorAll('h1').forEach(x => x.remove()); f.push(c); } else if (l.length) { f.push(el('ul', { className: 'facts' }, ...l.map(t => el('li', { textContent: t })))); } }
    f.push(el('h3', { textContent: T('what') }), ...['w1', 'w2', 'w3'].map(k => el('p', { textContent: T(k) })), el('h3', { textContent: T('src') }), el('p', { textContent: T('srcT') }), el('h3', { textContent: T('priv') }), el('p', { textContent: T('privT') }));
    if (kept().length) { const x = btn(T('forget'), () => { keepAll([]); x.replaceWith(el('p', { textContent: T('forgot') })); }); f.push(x); } const bk = town && bookOf(town); if (bk) { f.push(el('p'), el('a', { className: 'big go', href: bk[0], target: '_blank', rel: 'noopener', textContent: bk[1], onclick: () => tell('book') })); }
    f.push(el('h3', { textContent: T('tes') }), el('div', { className: 'col' }, town && el('a', { className: 'big', href: giant(house), target: '_blank', rel: 'noopener', textContent: T('giant', { a: town.name }), onclick: () => tell('install') }), el('a', { className: 'big', href: 'https://play.google.com/store/apps/details?id=io.github.ces107.teselo', target: '_blank', rel: 'noopener', textContent: T('tesB') }))); sheet(...f);
  }
  $('name').onclick = $('credit').onclick = $('credit0').onclick = infoSheet;

  // ---------- start: /pueblos/<slug>/, ?p=<code> or the first screen
  if (history.state && history.state.over) { const s = Object.assign({}, history.state); delete s.over; history.replaceState(s, ''); }
  const id = Q.get('p') || (D.querySelector('meta[name=pueblo]') || {}).content, refs = (location.hash.match(/casa=([0-9A-Za-z.,]+)/) || [])[1];
  const row = JSON.parse((D.querySelector('meta[name=pueblo]') || { dataset: {} }).dataset.row || 'null'); if (row && id === row[0] && !Q.get('p')) { seed = { id, name: row[1], n: row[2], pop: row[3], lon: row[4], lat: row[5], main: row[7] ? row[6] : '', alt: [row[6], ...(row[8] || '').split('|')].filter(Boolean), slug: location.pathname.replace(/\/(index\.html)?$/, '').split('/').pop() }; byId = new Map(); ready(seed); }
  if (id) { const v = Q.get('pueblo') && !id.includes('-') ? id + '-' + Q.get('pueblo') : id; if (B.dataset.s !== 'wait') { say('wait'); } engine().catch(() => null); (v.includes('-') ? loadAll() : seed ? Promise.resolve() : load()).then(() => { const t = byId.get(v) || byId.get(id.slice(0, 5)), old = kept().find(x => x.id === (t || {}).id) || {}, was = readKin(old.k), came = readKin(refs), both = [...came, ...was.filter(x => !came.some(y => y.ref === x.ref))]; if (t) { $('waitbox').dataset.id = D.querySelector('meta[name=pueblo]') && !v.includes('-') ? t.id : ''; open(t, { refs: both.map(x => x.ref + (x.w ? '.' + x.w : '')).join(','), streets: both.map(x => (old.s || [])[was.findIndex(y => y.ref === x.ref)] || ''), sent: came.some(x => !was.some(y => y.ref === x.ref)), stay: true }); } else { home(); } }).catch(() => { town = { name: '', id }; fail(T('listErr')); $('waitbox').querySelector('button').onclick = () => location.reload(); }); }
  else { hits(); hero(); addEventListener('load', () => setTimeout(() => engine().catch(() => null), 1500)); }
  tell('open');
  window.app = { open: (i, o) => loadAll().then(() => open(byId.get(i), o)), search: async q => (await loadAll(), search(q)), findStreet: async q => (await getStreets(), findStreet(q)), get film() { return film; }, get t() { return film && film.town; }, get kin() { return kin; }, get job() { return job; }, slugs: async () => (await load(), [...bySlug].map(([k, v]) => [v.id, k])), link, streets: getStreets, show, goHouse, goNear, homeNear, skip() { const b = $('who').querySelector('button.big'); if (b) { b.click(); } } };
})();
