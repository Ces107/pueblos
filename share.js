// What people send: a vertical video of the film and a picture, both made on the phone itself. Nothing is uploaded
// film.frame(sec, w, h, total) draws one instant of the film in its own canvas; here the words are put on top and the frames become an MP4
(function (root) {
  'use strict';
  const VW = 720, VH = 1280, SECONDS = 20, OPEN = 1.7, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); };
  const FONT = 'Fredoka, system-ui, sans-serif', BROWN = '#5b3520', INK = '#4a2f20', CREAM = '#fff8ea', GOLD = '#ffc02e', GOLD2 = '#c98a10', EDGE = '#d9c49a';
  const fonts = () => Promise.all(['400', '500', '600', '700'].map(w => document.fonts.load(w + ' 40px Fredoka', 'Añ1€').catch(() => null))), sheetOf = film => film.canvas || document.getElementById('c');

  function fit(g, text, weight, size, max) { do { g.font = `${weight} ${size}px ${FONT}`; if (g.measureText(text).width <= max) { break; } size -= 2; } while (size > 12); return size; }
  function panel(g, x, y, w, h, r, fill, edge) { g.fillStyle = edge; g.beginPath(); g.roundRect(x, y + 6, w, h, r); g.fill(); g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
  function pin(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = GOLD; g.strokeStyle = BROWN; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(2, 22); g.lineTo(22, 4); g.lineTo(42, 22); g.lineTo(36, 22); g.lineTo(36, 42); g.lineTo(8, 42); g.lineTo(8, 22); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  const hex = (a, b, k) => 'rgb(' + [0, 2, 4].map(i => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - k) + parseInt(b.slice(1 + i, 3 + i), 16) * k)).join(',');

  // where the name of each house goes, over its roof, in a picture of w x h; names that would cover each other go one above the other
  function tags(film, L, w, h, k) {
    const t = film.town, hi = 30 * (k || 1), out = L.map(a => { const b = a.h, p = t.project(b.x, b.y + (b.peak || b.h || 6) + 2.5, b.z), x = (p[0] + 1) / 2 * w, half = a.text.length * 4.3 * (k || 1) + 12; return { h: b, text: a.text, x: cl(x, half + 6, w - half - 6), y: (1 - p[1]) / 2 * h, half, off: p[2] > 1 || Math.abs(p[0]) > 1.02 || Math.abs(p[1]) > 1.02 }; }).sort((a, b) => b.y - a.y);
    out.forEach((a, i) => { for (let n = 0; n < 12; n++) { const c = out.slice(0, i).find(b => !b.off && Math.abs(b.y - a.y) < hi && Math.abs(b.x - a.x) < a.half + b.half); if (!c) { break; } a.y = c.y - hi - 1; } }); return out;
  }
  const first = (film, st) => st.part === 'today' || (st.part === 'end' && st.sec > film.plan.total + 2.4) ? 1 : 0;   // then the film itself paints the name of the first house
  function drawTags(g, film, I, w, h, k, al, st) { const L = (I.houses || []).slice(st ? first(film, st) : 1); if (al <= 0 || !I.houses || I.houses.length < 2) { return; } g.save(); g.globalAlpha = al; g.textAlign = 'center'; for (const t of tags(film, L, w, h, k)) { if (t.off) { continue; } g.font = `600 ${15 * k}px ${FONT}`; const m = g.measureText(t.text).width + 20 * k; g.fillStyle = GOLD; g.beginPath(); g.roundRect(t.x - m / 2, t.y - 27 * k, m, 25 * k, 9 * k); g.fill(); g.fillStyle = INK; g.fillText(t.text, t.x, t.y - 9.5 * k); } g.restore(); }

  // the words of one frame. I = { name, prov, url, credit, houses, house, line, hold, y, count(n) }. While time runs: the name and the year, nothing more
  function words(g, I, st, end, title) {   // end 0..1: the last panel · title 0..1: «1900-2026» in place of the year
    const dk = ease(((st.dark || 0) - .25) / .5), haze = hex('#f6ecd6', '#352c3b', dk).replace('rgb', 'rgba'), al = 1 - .45 * dk, ink = hex(BROWN, '#fff3d6', dk) + ')', mid = VW / 2, HZ = 390;
    const f = g.createLinearGradient(0, 0, 0, HZ); f.addColorStop(0, haze + `,${.95 * al})`); f.addColorStop(.62, haze + `,${.74 * al})`); f.addColorStop(1, haze + ',0)'); g.fillStyle = f; g.fillRect(0, 0, VW, HZ);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = ink; fit(g, I.name, 600, 54, VW - 80); g.fillText(I.name, mid, 88); if (I.prov) { g.font = `400 27px ${FONT}`; g.fillText(I.prov, mid, 124, VW - 80); }
    const year = String(Math.min(2026, Math.floor(st.year))); g.globalAlpha = 1 - title; g.font = `700 168px ${FONT}`; g.fillText(year, mid, 268); g.globalAlpha = title; if (title > 0) { fit(g, '1900–2026', 700, 168, VW - 70); g.fillText('1900–2026', mid, 252); } g.globalAlpha = 1;
    const e = ease(end); if (e > 0 && !I.house) { g.globalAlpha = e; const c = I.count(st.count); fit(g, c, 500, 28, VW - 60); g.fillText(c, mid, 314); g.globalAlpha = 1; }
    if (st.part === 'house' && I.hold) { const z = fit(g, I.hold, 500, 32, VW - 110), w = g.measureText(I.hold).width + 60; panel(g, mid - w / 2, 300, w, 68, 24, CREAM, EDGE); g.fillStyle = BROWN; g.fillText(I.hold, mid, 334 + z * .36); }
    if (st.part === 'map' && I.undated) { const z = fit(g, I.undated, 500, 30, VW - 110), w = g.measureText(I.undated).width + 60; panel(g, mid - w / 2, 300, w, 64, 24, CREAM, EDGE); g.fillStyle = BROWN; g.fillText(I.undated, mid, 332 + z * .36); }
    const h = I.house ? 224 : 176, y = VH - 50 - h * e; if (e > 0) {
      g.globalAlpha = e; panel(g, 36, y - 34, VW - 72, h, 34, CREAM, EDGE); g.fillStyle = BROWN;
      if (I.house) { pin(g, 66, y - 6, 1.6); g.textAlign = 'left'; const z = fit(g, I.line, 600, 46, VW - 240); g.fillText(I.line, 156, y + 28 + z * .36); g.textAlign = 'center'; }
      else { const s = I.en ? `How ${I.name} grew, house by house` : `Así creció ${I.name}, casa a casa`; fit(g, s, 600, 38, VW - 130); g.fillText(s, mid, y + 24); }
      const by = y + (I.house ? 104 : 54); panel(g, 62, by, VW - 124, 64, 24, GOLD, GOLD2); g.fillStyle = INK; fit(g, I.url, 600, 32, VW - 170); g.fillText(I.url, mid, by + 43); g.globalAlpha = 1;
    }
    if (e < 1) { g.globalAlpha = 1 - e; g.font = `600 27px ${FONT}`; const w = g.measureText(I.url).width + 44; g.fillStyle = '#fff8eae6'; g.beginPath(); g.roundRect(mid - w / 2, VH - 112, w, 52, 20); g.fill(); g.fillStyle = INK; g.fillText(I.url, mid, VH - 77); g.globalAlpha = 1; }
    g.fillStyle = '#fff8eacc'; const cr = (I.credit || 'Catastro · CC BY 4.0 scne.es, IGN · © OpenStreetMap') + (I.en ? ' · heights are estimates' : ' · alturas aproximadas'); fit(g, cr, 400, 17, VW - 60); const w = g.measureText(cr).width + 24; g.beginPath(); g.roundRect(mid - w / 2, VH - 34, w, 26, 10); g.fill(); g.fillStyle = INK; g.fillText(cr, mid, VH - 15);
  }
  // the whole town in the hand, by day, in any year, for the pictures
  function still(film, w, h, sec, tight, more) { const t = film.town, tan = Math.tan(18 * Math.PI / 180); film.frame(0, w, h); t.mark(null); t.draw(w, h, Object.assign({ yaw: .6, pitch: .74, dist: t.R * Math.max(1.06 / (tan * w / h), tight / tan), tx: 0, tz: 0, sec, old: 1 - ease((sec - film.plan.w[2]) / 4), hour: .62, dark: 0, rank: 0, ratio: 1, shift: w < h ? -.09 : .1 }, more || {})); return sheetOf(film); }
  function opening() { return Object.assign(document.createElement('canvas'), { width: VW, height: VH }); }
  function rewind(film, I, s, c) {   // only for a film without an opening of its own: today's town, near enough to fill the picture, then back to 1900
    const F = film.plan, k = ease((s - .4) / (OPEN - .65)), sec = F.g1 + 2 + (4.98 - F.g1 - 2) * k, y = film.yearAt(sec), q = c.getContext('2d', { alpha: false }), t = film.town; q.drawImage(still(film, VW, VH, sec, .95, { dist: t.R * .66 / (Math.tan(18 * Math.PI / 180) * VW / VH), pitch: .62, shift: -.06 }), 0, 0, VW, VH);
    words(q, I, { year: y, count: 0, dark: 0 }, 0, 1 - ease((s - .4) / .3));
  }
  function paint(film, g, I, s, total, first) {
    if (film.opening) { const e = (s - (total - 3.4)) / .7, st = film.frame(s, VW, VH, total, { opening: true, shift: -.06 + .08 * ease((s - (total - 4.4)) / 1.4) }); g.drawImage(sheetOf(film), 0, 0, VW, VH); drawTags(g, film, I, VW, VH, 1.7, Math.max(ease(e), st.part === 'today' ? 1 : 0), st); words(g, I, st, e, 1 - ease((s - 1.1) / .35)); return; }
    const k = 1 - ease((s - OPEN + .25) / .5); if (first && k > 0) { rewind(film, I, Math.min(s, OPEN), first); if (k >= 1) { g.drawImage(first, 0, 0); return; } }
    const st = film.frame(Math.max(0, s - OPEN + .4), VW, VH, total - OPEN + .4, { shift: -.06 }), e = (s - (total - 3.4)) / .7; g.drawImage(sheetOf(film), 0, 0, VW, VH); drawTags(g, film, I, VW, VH, 1.7, ease(e), st); words(g, I, st, e, 0);
    if (first && k > 0) { g.globalAlpha = k; g.drawImage(first, 0, 0); g.globalAlpha = 1; }
  }

  const canCodec = () => 'VideoEncoder' in root && 'VideoFrame' in root, canRec = () => 'MediaRecorder' in root && !!HTMLCanvasElement.prototype.captureStream;
  async function codec() {
    if (!canCodec()) { return null; }
    for (const c of ['avc1.640020', 'avc1.64001f', 'avc1.4d0020', 'avc1.42e01f', 'avc1.42001f']) { for (const hw of ['no-preference', 'prefer-software']) { const f = { codec: c, width: VW, height: VH, bitrate: 3.8e6, framerate: 30, hardwareAcceleration: hw, avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(f)).supported) { return f; } } catch (e) { /* next one */ } } } return null;
  }
  const rest = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  const script = src => root.Mp4Muxer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });

  const heard = new WeakMap();   // the sound of a film takes seconds to make: one that was made is kept, with its film and its length
  function audio(film, total) { const key = total + '|' + (film.opening || 0), h = heard.get(film); if (h && h.key === key) { return h.p; } const p = film.opening ? film.audio(total, { opening: true }) : film.audio(total - OPEN + .4); heard.set(film, { key, p }); p.catch(() => heard.delete(film)); return p; }
  async function patient(p, stop) { let end = false, r = null; p.then(x => { r = x; end = true; }, () => { end = true; }); while (!end && !stop.off) { await new Promise(k => setTimeout(k, 60)); if (stop.gate) { await stop.gate(); } } return r; }   // whoever asks for something else in the meantime does not wait
  async function sound(film, total, raw) {   // the sound of the film as AAC, when the film has sound and the browser can write it
    if (!film.audio || (!raw && !('AudioEncoder' in root))) { return null; } const b = await audio(film, total); if (!b) { return null; } if (raw) { return { b, lead: film.opening ? 0 : OPEN - .4 }; }
    const cfg = { codec: 'mp4a.40.2', sampleRate: b.sampleRate, numberOfChannels: b.numberOfChannels, bitrate: 128000 }; if (!(await AudioEncoder.isConfigSupported(cfg)).supported) { return null; } return { b, cfg, lead: film.opening ? Math.max(0, total - b.duration) : OPEN - .4 };
  }
  async function putSound(mux, a) {
    let bad = null; const e = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: x => { bad = x; } }), { b, cfg } = a, N = 4096; e.configure(cfg); const lead = Math.round(a.lead * b.sampleRate), L = b.length + lead;
    for (let i = 0; i < L; i += N) { const n = Math.min(N, L - i), d = new Float32Array(n * b.numberOfChannels); for (let c = 0; c < b.numberOfChannels; c++) { const from = i - lead, x = b.getChannelData(c); if (from + n > 0) { d.set(x.subarray(Math.max(0, from), from + n), c * n + Math.max(0, -from)); } } const x = new AudioData({ format: 'f32-planar', sampleRate: b.sampleRate, numberOfFrames: n, numberOfChannels: b.numberOfChannels, timestamp: Math.round(i / b.sampleRate * 1e6), data: d }); e.encode(x); x.close(); }
    await e.flush(); e.close(); if (bad) { throw bad; }
  }

  async function mp4(film, I, g, cv, stop, tell, cfg, withSound) {
    await script('page/mp4-muxer.min.js'); const M = root.Mp4Muxer, a = withSound ? await patient(sound(film, SECONDS), stop) : null, target = new M.ArrayBufferTarget();
    if (stop.off) { return null; }
    // a slow phone gets fewer pictures a second in place of a longer wait
    const first = opening(); paint(film, g, I, 0, SECONDS, first); await rest(); for (let i = 0; i < 3; i++) { if (stop.gate) { await stop.gate(); } if (stop.off) { return null; } paint(film, g, I, 8 + i, SECONDS); await rest(); } if (stop.off) { return null; } const t0 = performance.now(); for (let i = 0; i < 5; i++) { paint(film, g, I, 11 + i / 30, SECONDS); g.getImageData(0, 0, 1, 1); } const ms = (performance.now() - t0) / 5, FPS = ms < 75 ? 30 : ms < 130 ? 24 : 20;
    const mux = new M.Muxer({ target, video: { codec: 'avc', width: VW, height: VH, frameRate: FPS }, ...(a ? { audio: { codec: 'aac', sampleRate: a.cfg.sampleRate, numberOfChannels: a.cfg.numberOfChannels } } : {}), fastStart: 'in-memory' });
    let bad = null; const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => { bad = e; } }); enc.configure(cfg);
    try {
      const n = SECONDS * FPS; for (let i = 0; i < n; i++) {
        if (stop.gate) { await stop.gate(); } if (stop.off) { return null; } if (bad) { throw bad; }
        paint(film, g, I, i / FPS, SECONDS, first); const f = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); enc.encode(f, { keyFrame: i % 60 === 0 }); f.close();
        while (enc.encodeQueueSize > 4 && !bad) { await new Promise(r => setTimeout(r, 4)); } tell((i + 1) / n * .98); await rest();
      }
      await enc.flush(); if (bad) { throw bad; } if (a) { await putSound(mux, a); } mux.finalize(); tell(1); return { blob: new Blob([target.buffer], { type: 'video/mp4' }), ext: 'mp4' };
    } finally { if (enc.state !== 'closed') { enc.close(); } }
  }
  async function record(film, I, g, cv, stop, tell) {   // browsers without an encoder of their own: record the canvas while it plays
    const type = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!type) { throw new Error('no recorder'); } const snd = await sound(film, SECONDS, true).catch(() => null);
    const first = opening(); paint(film, g, I, 0, SECONDS, first); const parts = [], stream = cv.captureStream(30); let cut = false, ac = null, src = null; if (snd) { try { ac = new AudioContext(); const to = ac.createMediaStreamDestination(); src = ac.createBufferSource(); src.buffer = snd.b; src.connect(to); stream.addTrack(to.stream.getAudioTracks()[0]); } catch (e) { src = null; } }
    const r = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 3.8e6 });
    return new Promise((ok, no) => {
      r.ondataavailable = e => { if (e.data.size) { parts.push(e.data); } }; r.onerror = e => no(e.error || new Error('recorder')); r.onstop = () => { if (ac) { ac.close(); } ok(stop.off || cut ? null : { blob: new Blob(parts, { type: type.split(';')[0] }), ext: type.includes('mp4') ? 'mp4' : 'webm' }); }; r.start(500); if (src) { src.start(ac.currentTime + snd.lead); }
      const t0 = performance.now(), go = () => { const s = (performance.now() - t0) / 1000; if (stop.off || s >= SECONDS || (stop.busy && stop.busy())) { cut = s < SECONDS; r.stop(); return; } paint(film, g, I, s, SECONDS, first); tell(s / SECONDS); requestAnimationFrame(go); }; go();
    });
  }
  async function video(film, I, cv, stop, tell) {
    cv = cv || opening(); if (!('house' in I)) { I.house = null; }
    while (Share.busy) { await new Promise(r => setTimeout(r, 40)); } if (stop.off) { return null; }   // one that was cancelled is still putting its things away
    await fonts(); const g = cv.getContext('2d', { alpha: false }); Share.busy = true; let lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch (e) { /* not everywhere */ }
    try {
      const cfg = await codec();
      if (cfg) { try { return await mp4(film, I, g, cv, stop, tell, cfg, true); } catch (e) { console.warn('encoder', e); if (!canRec()) { throw e; } } }
      return await record(film, I, g, cv, stop, tell);
    } finally { Share.busy = false; film.live(); if (lock) { lock.release().catch(() => null); } }
  }
  // the picture: the town as it was and as it is, from the same place; with houses, the houses. was: also a square picture of the oldest year, for the free side of a wide screen
  async function card(film, I, was) {
    await fonts(); const W = 1080, H = 1350, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d', { alpha: false }), P = film.plan; g.fillStyle = '#f3e6c8'; g.fillRect(0, 0, W, H); let old = null;
    const pic = (c, x, y, w, h, top) => { g.fillStyle = EDGE; g.beginPath(); g.roundRect(x, y + 8, w, h, 30); g.fill(); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 30); g.clip(); g.drawImage(c, x, y, w, h); if (top) { g.translate(x, y); top(); } g.restore(); };
    const tag = (t, x, y) => { g.font = `700 76px ${FONT}`; const w = g.measureText(t).width + 48; g.fillStyle = CREAM; g.beginPath(); g.roundRect(x, y, w, 92, 24); g.fill(); g.fillStyle = BROWN; g.textAlign = 'left'; g.fillText(t, x + 24, y + 72); };
    const sec = film.town.before(1900.99) > film.town.count * .08 ? 4.98 : P.w[1] + 1.2, then = Math.min(2026, Math.floor(film.yearAt(sec)));
    try {
      if (was) { old = Object.assign(document.createElement('canvas'), { width: 640, height: 560 }); old.getContext('2d').drawImage(still(film, 640, 560, sec, .92, { shift: 0 }), 0, 0); }
      g.fillStyle = BROWN; g.textAlign = 'center'; fit(g, I.name, 600, 74, W - 100); g.fillText(I.name, W / 2, 98); g.font = `400 32px ${FONT}`; g.fillText(I.prov, W / 2, 142, W - 100);
      if (I.house) { const w = W - 80, h = 860; film.frame(.6, w, h, 0, { opening: true }); pic(sheetOf(film), 40, 172, w, h, () => drawTags(g, film, I, w, h, 2.1, 1)); panel(g, 40, 1064, W - 80, 130, 30, CREAM, EDGE); pin(g, 74, 1090, 1.75); g.fillStyle = BROWN; g.textAlign = 'left'; fit(g, I.line, 600, 62, W - 260); g.fillText(I.line, 184, 1151); }
      else { pic(still(film, W - 80, 500, sec, .7), 40, 172, W - 80, 500); tag(String(then), 64, 196); if (I.undated) { fit(g, I.undated, 500, 30, W - 200); const w = g.measureText(I.undated).width + 40; panel(g, W / 2 - w / 2, 604, w, 54, 18, CREAM, EDGE); g.fillStyle = BROWN; g.textAlign = 'center'; g.fillText(I.undated, W / 2, 641); } pic(still(film, W - 80, 500, P.g1 + 2, .7), 40, 696, W - 80, 500); tag('2026', 64, 720); }
      panel(g, 40, 1222, W - 80, 72, 26, GOLD, GOLD2); g.fillStyle = INK; g.textAlign = 'center'; fit(g, I.url, 600, 38, W - 160); g.fillText(I.url, W / 2, 1271); const cr = (I.credit || 'Catastro · CC BY 4.0 scne.es, IGN') + (I.en ? ' · heights are estimates' : ' · alturas aproximadas'); fit(g, cr, 400, 19, W - 80); g.fillText(cr, W / 2, 1331);
    } finally { film.live(); }
    return new Promise((ok, no) => cv.toBlob(b => b ? ok({ blob: b, was: old, year: then }) : no(new Error('picture')), 'image/jpeg', .9));
  }
  const Share = root.Share = { video, card, tags, first, canVideo: () => canCodec() || canRec(), seconds: SECONDS, busy: false, codec, still };
})(window);
