// The book «Todos los pueblos de España» shown with the page of the town that is open: its own drawing as it is printed (black on white, 1:20.000), and its page number.
//   BookPage.card(t, { en, tell, small })  -> a promise of one <a>, or of null: the book is not on sale yet, or nothing is known of this place. t: a row of TownData.list() or villages(), or { id, name }; small: true = the low one, 70 px. The houses come from TownData or, on a page with night-plan.js, from there; with neither, data.js is brought
//   BookPage.town(slug)             -> a promise of its row of TownData.list()
//   BookPage.seen(e, tell)          -> tell('shelf') once, when at least half of e is on the screen; card does it by itself. A touch is tell('book', 'todos') or, for the atlas, tell('book', 'agua')
//   BookPage.drowned(t, { en, tell }) -> the same for the atlas of the villages under a reservoir, only in the provinces that have one, with the name of the nearest
//   BookPage.href()                 -> the address of the book for this visitor, '' while it is not on sale (for the pages that show only a line)
//   BookPage.shop()                 -> 'es', 'com', 'co.uk' ...: the visitor's Amazon, by the clock of the phone; nothing is asked or sent
// Data: pages/<pp>.json and the houses of pack. On sale or not, and where: the two lines below. With asin empty no page shows anything, and none asks for more than this file.
// On this PC only, ?libro=ver shows the card before the book is on sale.
// asin: empty = not on sale, nothing is shown. from: not before that day. shops: the Amazons that sell this edition, the first one for everybody else (look at each before adding it)
window.BOOK_ALL = { asin: '', from: '2027-01-03', shops: ['es'] };
window.BOOK_DROWNED = { asin: 'B0HXZ972R8', shops: ['es'] };
(function (root) {
  'use strict';
  const D = document, me = D.currentScript && D.currentScript.src, BASE = root.TOWN_BASE || (me ? me.replace(/[^/]*$/, '') : ''), WIN = 680, KY = 110574;
  const got = new Map(), json = u => { if (!got.has(u)) { got.set(u, fetch(BASE + 'pages/' + u).then(r => r.ok ? r.json() : null).catch(() => { got.delete(u); return null; })); } return got.get(u); };
  const el = (tag, props, ...kids) => { const e = Object.assign(D.createElement(tag), props); e.append(...kids); return e; };
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]libro=ver/.test(location.search);
  const ZONES = { London: 'co.uk', Dublin: 'ie', Berlin: 'de', Vienna: 'de', Zurich: 'de', Busingen: 'de', Paris: 'fr', Monaco: 'fr', Brussels: 'com.be', Rome: 'it', San_Marino: 'it', Vatican: 'it', Amsterdam: 'nl', Warsaw: 'pl', Stockholm: 'se', Madrid: 'es', Canary: 'es', Ceuta: 'es', Tokyo: 'co.jp' };
  const CANADA = /Toronto|Vancouver|Montreal|Edmonton|Winnipeg|Halifax|St_Johns|Regina|Moncton|Whitehorse|Iqaluit|Yellowknife/;
  function shop(zone) {
    const z = zone || Intl.DateTimeFormat().resolvedOptions().timeZone || '', city = z.split('/').pop();
    if (ZONES[city]) { return ZONES[city]; } if (/^Australia\//.test(z)) { return 'com.au'; } if (/^America\//.test(z)) { return CANADA.test(z) ? 'ca' : 'com'; } return 'es';
  }
  function link(b) {   // the visitor's shop if this edition is sold there, else Spain's, or America's for the Americas
    const s = shop(), on = b.shops || ['es']; return 'https://www.amazon.' + (on.includes(s) ? s : on.includes('com') && /^(America|Pacific)\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone) ? 'com' : on[0]) + '/dp/' + b.asin;
  }
  const onSale = b => !!(b && b.asin && (!b.from || Date.now() >= Date.parse(b.from + 'T00:00:00+01:00')));

  // ---------- counted: how many times it is seen, how many it is touched
  function seen(e, tell) {
    if (!tell || !root.IntersectionObserver) { return; }
    const eye = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { eye.disconnect(); tell('shelf'); } }, { threshold: .5 }); eye.observe(e);
  }
  let data = null; const need = () => {   // the houses, on a page that has none of its own
    if (root.TownData || root.NightPlan) { return Promise.resolve(); }
    data = data || new Promise((ok, no) => D.head.append(el('script', { src: BASE + 'data.js', onload: ok, onerror: () => { data = null; no(new Error('data.js')); } }))); return data;
  };
  const town = async slug => { await need(); return (await root.TownData.list()).find(t => t.slug === slug); };

  // ---------- the drawing
  async function shapes(id, r) {   // -> rings in metres from the upper left corner, all to be filled together so that the courtyards stay open
    if (r[5] === '=') { const a = await json(id + '.json'); return a && [a.map(p => p.map((v, i) => i % 2 ? WIN - v / 3 : v / 3))]; }
    const files = (r[5] || id).split(','), kx = 111320 * Math.cos(r[4] * Math.PI / 180), out = [];
    for (const f of files) {
      if (!root.TownData) {   // a page with night-plan.js (cesio.es/enciende): the same houses, in metres from its own middle
        const P = await root.NightPlan.load(f), k = 111320 * Math.cos(P.lat * Math.PI / 180), X = v => WIN / 2 + (P.lon + v / k - r[3]) * kx, Y = v => WIN / 2 - (P.lat + v / KY - r[4]) * KY;
        for (let i = 0; i < P.n; i++) {
          if (Math.abs(X(P.cx[i]) - WIN / 2) > WIN || Math.abs(Y(P.cy[i]) - WIN / 2) > WIN) { continue; } const R = [];
          for (let q = P.first[i]; q < P.first[i + 1]; q++) { const a = []; for (let j = P.at[q]; j < P.at[q + 1]; j++) { a.push(X(P.X[j]), Y(P.Y[j])); } R.push(a); } out.push(R);
        } continue;
      }
      for (const b of await root.TownData.buildings(f)) {
        if (Math.abs(b.lon - r[3]) * kx > WIN || Math.abs(b.lat - r[4]) * KY > WIN) { continue; }
        out.push(b.polys.flat().map(g => Array.from(g, (v, i) => i % 2 ? WIN / 2 - (v - r[4]) * KY : WIN / 2 + (v - r[3]) * kx)));
      }
    }
    return out;
  }
  function draw(canvas, S) {
    const g = canvas.getContext('2d'), k = canvas.width / WIN; g.fillStyle = '#fff'; g.fillRect(0, 0, canvas.width, canvas.height); g.fillStyle = g.strokeStyle = '#111'; g.lineWidth = .3;
    for (const rings of S) {
      g.beginPath(); for (const p of rings) { for (let i = 0; i < p.length; i += 2) { g[i ? 'lineTo' : 'moveTo'](p[i] * k, p[i + 1] * k); } g.closePath(); }
      g.fill('evenodd'); if (S.length > 1) { g.stroke(); }   // the hair between two houses that touch
    }
  }

  // ---------- what goes on the page
  const num = (n, en) => n.toLocaleString(en ? 'en-GB' : 'es-ES', { useGrouping: 'always' });
  async function card(t, o) {
    const b = root.BOOK_ALL, id = t && String(t.of || t.id), q = o || {}, en = q.en; if (!onSale(b) && !local || !/^\d{5}$/.test(id)) { return null; }
    const r = ((await json(id.slice(0, 2) + '.json')) || {})[id]; if (!r) { return null; }
    if (r[5] !== '=') { await need().catch(() => null); } const S = await shapes(id, r).catch(() => null); if (!S || !S.length) { return null; }
    const px = Math.round((q.small ? 60 : q.size || 84) * Math.min(3, root.devicePixelRatio || 1)), c = el('canvas', { width: px, height: px }), name = (t.of ? t.ofName : t.name) || t.name; draw(c, S); c.setAttribute('aria-hidden', 'true');
    const page = (en ? 'page\u00a0' : 'página\u00a0') + r[0], where = r[6] ? `${r[6]}, ${page}` : page.charAt(0).toUpperCase() + page.slice(1);   // r[6]: the village that is drawn, when the council has another name
    const a = el('a', { className: q.small ? 'bookpage small' : 'bookpage', target: '_blank', rel: 'noopener', href: b && b.asin ? link(b) : '#', onclick: () => q.tell && q.tell('book', 'todos') }, c,
      el('span', {}, el('b', { textContent: name.replace('/', ' / ') }), el('span', { textContent: where }), el('u', { textContent: en ? `The book of the ${num(8132, 1)} towns of Spain` : `El libro de los ${num(8132)} pueblos` })));
    seen(a, q.tell); return a;
  }
  async function drowned(t, o) {
    const q = o || {}, b = root.BOOK_DROWNED; if (!onSale(b)) { return null; }
    const L = ((await json('drowned.json')) || {})[t.id.slice(0, 2)]; if (!L) { return null; }
    const far = v => Math.hypot((v[1] - t.lon) * Math.cos(t.lat * Math.PI / 180), v[2] - t.lat), v = L.slice().sort((x, y) => far(x) - far(y))[0];
    return el('a', { className: 'bookmore', target: '_blank', rel: 'noopener', href: link(b), onclick: () => q.tell && q.tell('book', 'agua'), textContent: q.en ? `${v[0]} and other villages emptied by a reservoir: the book` : `${v[0]} y otros pueblos que vació un embalse: el libro` });
  }
  D.head.append(el('style', { textContent: `.bookpage{display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;padding:7px 14px 7px 7px;background:#fff;color:#111;text-decoration:none;border-radius:10px;text-align:left}
.bookpage canvas{width:84px;height:84px;display:block}.bookpage>span{display:grid;gap:3px;min-width:0;font-size:15px;line-height:1.25}.bookpage b{font-weight:600;font-size:16px;line-height:1.2;overflow-wrap:anywhere}.bookpage u{text-underline-offset:3px}
.bookpage.small{padding:0;background:none;color:inherit;border-radius:0}.bookpage.small canvas{width:60px;height:60px}.bookpage.small>span{gap:0;font-size:14px;line-height:1.2}.bookpage.small b{font-size:15px}
.bookpage:focus-visible,.bookmore:focus-visible{outline:3px solid #ffc02e;outline-offset:2px}.bookmore{display:block;padding:12px 14px;color:inherit;font-size:15px;line-height:1.3;text-align:center}` }));
  const href = () => onSale(root.BOOK_ALL) ? link(root.BOOK_ALL) : local ? '#' : '';
  root.BookPage = { card, drowned, href, seen, town, shop, draw, shapes };
})(window);
