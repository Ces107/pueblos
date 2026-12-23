// What people send: a vertical video of the film and a picture card, both made on the phone itself. Nothing is uploaded
// film.frame(sec, w, h, total) draws one instant of the film in its own canvas; here the words are put on top and the frames become an MP4
(function (root) {
  'use strict';
  const VW = 720, VH = 1280, SECONDS = 18, OPEN = 1.7, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = k => { k = cl(k, 0, 1); return k * k * (3 - 2 * k); };
  const FONT = 'Fredoka, system-ui, sans-serif', BROWN = '#5b3520', INK = '#4a2f20', CREAM = '#fff8ea', GOLD = '#ffc02e', GOLD2 = '#c98a10', EDGE = '#d9c49a';
  const fonts = () => Promise.all(['400', '500', '600', '700'].map(w => document.fonts.load(w + ' 40px Fredoka', 'Añ1€').catch(() => null)));

  function fit(g, text, weight, size, max) { do { g.font = `${weight} ${size}px ${FONT}`; if (g.measureText(text).width <= max) { break; } size -= 2; } while (size > 12); return size; }
  function lines(g, text, max) { const out = []; let l = ''; for (const w of text.split(' ')) { if (l && g.measureText(l + ' ' + w).width > max) { out.push(l); l = w; } else { l = l ? l + ' ' + w : w; } } out.push(l); return out; }
  function panel(g, x, y, w, h, r, fill, edge) { g.fillStyle = edge; g.beginPath(); g.roundRect(x, y + 6, w, h, r); g.fill(); g.fillStyle = fill; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }
  function pin(g, x, y, s) { g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = GOLD; g.strokeStyle = BROWN; g.lineWidth = 3; g.lineJoin = 'round'; g.beginPath(); g.moveTo(2, 22); g.lineTo(22, 4); g.lineTo(42, 22); g.lineTo(36, 22); g.lineTo(36, 42); g.lineTo(8, 42); g.lineTo(8, 22); g.closePath(); g.fill(); g.stroke(); g.restore(); }

  // the words of one frame. I = { name, prov, url, house, line, count(n) }
  const hex = (a, b, k) => 'rgb(' + [0, 2, 4].map(i => Math.round(parseInt(a.slice(1 + i, 3 + i), 16) * (1 - k) + parseInt(b.slice(1 + i, 3 + i), 16) * k)).join(',');
  function words(g, I, year, n, end, dark, seen) {   // seen 0..1: how much of the year is there yet   // dark 0..1: at night the letters are light and the haze behind them is dark
    const dk = ease(((dark || 0) - .25) / .5), haze = hex('#f6ecd6', '#352c3b', dk), al = 1 - .45 * dk, ink = hex(BROWN, '#fff3d6', dk) + ')';
    const mid = VW / 2, fade = g.createLinearGradient(0, 0, 0, 460); fade.addColorStop(0, haze.replace('rgb', 'rgba') + `,${.97 * al})`); fade.addColorStop(.76, haze.replace('rgb', 'rgba') + `,${.82 * al})`); fade.addColorStop(1, haze.replace('rgb', 'rgba') + ',0)'); g.fillStyle = fade; g.fillRect(0, 0, VW, 460);
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = ink; fit(g, I.name, 600, 56, VW - 80); g.fillText(I.name, mid, 112); g.font = `400 28px ${FONT}`; g.fillText(I.prov, mid, 150, VW - 80);
    g.globalAlpha = seen === undefined ? 1 : seen; fit(g, I.big || '2026', 700, 172, VW - 70); g.fillText(I.big || Math.min(2026, Math.floor(year)), mid, I.big ? 284 : 302); const c = I.count(n); fit(g, c, 500, 29, VW - 60); g.fillText(c, mid, 350); g.globalAlpha = 1;
    const e = ease(end), h = I.house ? 236 : 186, y = VH - 56 - h * e; if (e > 0) {
      g.globalAlpha = e; panel(g, 36, y - 34, VW - 72, h, 34, CREAM, EDGE); g.fillStyle = BROWN;
      if (I.house) { pin(g, 66, y - 6, 1.6); g.textAlign = 'left'; const z = fit(g, I.line, 600, 46, VW - 240); g.fillText(I.line, 156, y + 28 + z * .36); g.textAlign = 'center'; }
      else { fit(g, I.en ? `How ${I.name} grew, house by house` : `Así creció ${I.name}, casa a casa`, 600, 38, VW - 130); g.fillText(I.en ? `How ${I.name} grew, house by house` : `Así creció ${I.name}, casa a casa`, mid, y + 24); }
      const by = y + (I.house ? 104 : 54); panel(g, 62, by, VW - 124, 64, 24, GOLD, GOLD2); g.fillStyle = INK; fit(g, I.url, 600, 32, VW - 170); g.fillText(I.url, mid, by + 43); g.globalAlpha = 1;
    }
    if (e < 1) { g.globalAlpha = 1 - e; g.font = `600 27px ${FONT}`; const w = g.measureText(I.url).width + 44; g.fillStyle = '#fff8eae6'; g.beginPath(); g.roundRect(mid - w / 2, VH - 112, w, 52, 20); g.fill(); g.fillStyle = INK; g.fillText(I.url, mid, VH - 77); g.globalAlpha = 1; }
    g.font = `400 17px ${FONT}`; g.fillStyle = '#fff8eacc'; const cr = 'Catastro · CC BY 4.0 scne.es, IGN · ' + (I.en ? 'heights are estimates' : 'alturas aproximadas'), w = g.measureText(cr).width + 24; g.beginPath(); g.roundRect(mid - w / 2, VH - 34, w, 26, 10); g.fill(); g.fillStyle = INK; g.fillText(cr, mid, VH - 15);
  }
  // the town in the hand, by day, in any year: for the first instant of the video (it is also its thumbnail in a chat) and for the picture card
  function still(film, w, h, sec, tight) { const t = film.town, tan = Math.tan(18 * Math.PI / 180); film.frame(0, w, h); const d = t.R * Math.max(1.06 / (tan * w / h), tight / tan); t.mark(null); t.draw(w, h, { yaw: .6, pitch: .74, dist: d, tx: 0, tz: 0, sec, old: 1 - ease((sec - film.plan.w[2]) / 4), hour: .62, dark: 0, rank: 0, ratio: 1, shift: w < h ? -.09 : .1 }); return film.canvas || document.getElementById('c'); }
  function opening() { return Object.assign(document.createElement('canvas'), { width: VW, height: VH }); }
  function rewind(film, I, s, c) {   // the first instants: the town as it is today, then back to 1900 with its buildings leaving, and the film starts from there
    const F = film.plan, k = ease((s - .4) / (OPEN - .65)), sec = F.g1 + 2 + (4.98 - F.g1 - 2) * k, y = film.yearAt(sec), q = c.getContext('2d', { alpha: false }); q.drawImage(still(film, VW, VH, sec, .95), 0, 0, VW, VH);
    words(q, k > 0 ? { ...I, house: null } : { ...I, big: '1900–2026', house: null, count: () => I.en ? 'How it grew, house by house' : 'Así creció, casa a casa' }, y, film.town.before(y), 0, 0);
  }
  const shown = (film, r) => r && r.year ? r : film.state || { year: 2026, count: film.town.count };
  function paint(film, g, I, s, total, first) {
    const k = 1 - ease((s - OPEN + .25) / .5); if (first && k > 0) { rewind(film, I, Math.min(s, OPEN), first); if (k >= 1) { g.drawImage(first, 0, 0); return; } }
    const st = shown(film, film.frame(Math.max(0, s - OPEN + .4), VW, VH, total - OPEN + .4, { shift: -.09 })); g.drawImage(film.canvas || document.getElementById('c'), 0, 0, VW, VH); words(g, I, st.year, st.count, (s - (total - 3.6)) / .7, st.dark, first ? ease((s - OPEN) / .35) : 1);
    if (first && k > 0) { g.globalAlpha = k; g.drawImage(first, 0, 0); g.globalAlpha = 1; }
  }

  const canCodec = () => 'VideoEncoder' in root && 'VideoFrame' in root, canRec = () => 'MediaRecorder' in root && !!HTMLCanvasElement.prototype.captureStream;
  async function codec() {
    if (!canCodec()) { return null; }
    for (const c of ['avc1.640020', 'avc1.64001f', 'avc1.4d0020', 'avc1.42e01f', 'avc1.42001f']) { for (const hw of ['no-preference', 'prefer-software']) { const f = { codec: c, width: VW, height: VH, bitrate: 3.8e6, framerate: 30, hardwareAcceleration: hw, avc: { format: 'avc' } }; try { if ((await VideoEncoder.isConfigSupported(f)).supported) { return f; } } catch (e) { /* next one */ } } } return null;
  }
  const rest = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
  const script = src => root.Mp4Muxer ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });

  async function sound(film, total) {   // the sound of the film as AAC, when the film has sound and the browser can write it
    if (!film.audio || !('AudioEncoder' in root)) { return null; } const b = await film.audio(total - OPEN + .4); if (!b) { return null; }
    const cfg = { codec: 'mp4a.40.2', sampleRate: b.sampleRate, numberOfChannels: b.numberOfChannels, bitrate: 128000 }; if (!(await AudioEncoder.isConfigSupported(cfg)).supported) { return null; } return { b, cfg };
  }
  async function putSound(mux, a) {
    let bad = null; const e = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: x => { bad = x; } }), { b, cfg } = a, N = 4096; e.configure(cfg); const lead = Math.round((OPEN - .4) * b.sampleRate), L = b.length + lead;
    for (let i = 0; i < L; i += N) { const n = Math.min(N, L - i), d = new Float32Array(n * b.numberOfChannels); for (let c = 0; c < b.numberOfChannels; c++) { const from = i - lead, x = b.getChannelData(c); if (from + n > 0) { d.set(x.subarray(Math.max(0, from), from + n), c * n + Math.max(0, -from)); } } const x = new AudioData({ format: 'f32-planar', sampleRate: b.sampleRate, numberOfFrames: n, numberOfChannels: b.numberOfChannels, timestamp: Math.round(i / b.sampleRate * 1e6), data: d }); e.encode(x); x.close(); }
    await e.flush(); e.close(); if (bad) { throw bad; }
  }

  async function mp4(film, I, g, cv, stop, tell, cfg, withSound) {
    await script('page/mp4-muxer.min.js'); const M = root.Mp4Muxer, a = withSound ? await sound(film, SECONDS).catch(() => null) : null, target = new M.ArrayBufferTarget();
    // a slow phone gets fewer pictures a second in place of a longer wait
    const first = opening(); for (let i = 0; i < 3; i++) { paint(film, g, I, 6 + i, SECONDS); await rest(); } const t0 = performance.now(); for (let i = 0; i < 5; i++) { paint(film, g, I, 9 + i / 30, SECONDS); g.getImageData(0, 0, 1, 1); } const ms = (performance.now() - t0) / 5, FPS = ms < 75 ? 30 : ms < 130 ? 24 : 20;
    const mux = new M.Muxer({ target, video: { codec: 'avc', width: VW, height: VH, frameRate: FPS }, ...(a ? { audio: { codec: 'aac', sampleRate: a.cfg.sampleRate, numberOfChannels: a.cfg.numberOfChannels } } : {}), fastStart: 'in-memory' });
    let bad = null; const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => { bad = e; } }); enc.configure(cfg);
    try {
      const n = SECONDS * FPS; for (let i = 0; i < n; i++) {
        if (stop.off) { return null; } if (bad) { throw bad; }
        paint(film, g, I, i / FPS, SECONDS, first); const f = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); enc.encode(f, { keyFrame: i % 60 === 0 }); f.close();
        while (enc.encodeQueueSize > 4 && !bad) { await new Promise(r => setTimeout(r, 4)); } tell((i + 1) / n * .98); await rest();
      }
      await enc.flush(); if (bad) { throw bad; } if (a) { await putSound(mux, a); } mux.finalize(); tell(1); return { blob: new Blob([target.buffer], { type: 'video/mp4' }), ext: 'mp4' };
    } finally { if (enc.state !== 'closed') { enc.close(); } }
  }
  function record(film, I, g, cv, stop, tell) {   // browsers without an encoder of their own: record the canvas while it plays
    const type = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)); if (!type) { return Promise.reject(new Error('no recorder')); }
    const first = opening(); paint(film, g, I, 0, SECONDS, first); const parts = [], r = new MediaRecorder(cv.captureStream(30), { mimeType: type, videoBitsPerSecond: 3.8e6 });
    return new Promise((ok, no) => {
      r.ondataavailable = e => { if (e.data.size) { parts.push(e.data); } }; r.onerror = e => no(e.error || new Error('recorder')); r.onstop = () => ok(stop.off ? null : { blob: new Blob(parts, { type: type.split(';')[0] }), ext: type.includes('mp4') ? 'mp4' : 'webm' }); r.start(500);
      const t0 = performance.now(), go = () => { const s = (performance.now() - t0) / 1000; if (stop.off || s >= SECONDS) { r.stop(); return; } paint(film, g, I, s, SECONDS, first); tell(s / SECONDS); requestAnimationFrame(go); }; go();
    });
  }
  async function video(film, I, cv, stop, tell) {
    while (Share.busy) { await new Promise(r => setTimeout(r, 40)); } if (stop.off) { return null; }   // one that was cancelled is still putting its things away
    await fonts(); const g = cv.getContext('2d', { alpha: false }); Share.busy = true; let lock = null; try { lock = await navigator.wakeLock.request('screen'); } catch (e) { /* not everywhere */ }
    try {
      const cfg = await codec();
      if (cfg) { try { return await mp4(film, I, g, cv, stop, tell, cfg, true); } catch (e) { console.warn('encoder', e); if (!canRec()) { throw e; } } }
      return await record(film, I, g, cv, stop, tell);
    } finally { Share.busy = false; film.live(); if (lock) { lock.release().catch(() => null); } }
  }

  // the picture: the town as it was and as it is, from the same place; with a house, the house
  async function card(film, I) {
    await fonts(); const W = 1080, H = 1350, cv = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = cv.getContext('2d', { alpha: false }), src = () => film.canvas || document.getElementById('c'); g.fillStyle = '#f3e6c8'; g.fillRect(0, 0, W, H);
    const pic = (draw, x, y, w, h) => { const c = draw(w, h); g.fillStyle = EDGE; g.beginPath(); g.roundRect(x, y + 8, w, h, 30); g.fill(); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 30); g.clip(); g.drawImage(c, x, y, w, h); g.restore(); };
    const tag = (t, x, y) => { g.font = `700 76px ${FONT}`; const w = g.measureText(t).width + 48; g.fillStyle = CREAM; g.beginPath(); g.roundRect(x, y, w, 92, 24); g.fill(); g.fillStyle = BROWN; g.textAlign = 'left'; g.fillText(t, x + 24, y + 72); };
    try {
      g.fillStyle = BROWN; g.textAlign = 'center'; fit(g, I.name, 600, 74, W - 100); g.fillText(I.name, W / 2, 98); g.font = `400 32px ${FONT}`; g.fillText(I.prov, W / 2, 142, W - 100);
      if (I.house) { pic((w, h) => { film.frame(SECONDS, w, h, SECONDS); return src(); }, 40, 172, W - 80, 860); panel(g, 40, 1064, W - 80, 130, 30, CREAM, EDGE); pin(g, 74, 1090, 1.75); g.fillStyle = BROWN; g.textAlign = 'left'; fit(g, I.line, 600, 62, W - 260); g.fillText(I.line, 184, 1151); }
      else { const P = film.plan, sec = film.town.before(1900.99) > film.town.count * .12 ? 4.98 : P.w[1] + 1.2, then = Math.min(2026, Math.floor(film.yearAt(sec))); pic((w, h) => still(film, w, h, sec, .92), 40, 172, W - 80, 500); tag(String(then), 64, 196); pic((w, h) => still(film, w, h, P.g1 + 2, .92), 40, 696, W - 80, 500); tag('2026', 64, 720); }
      panel(g, 40, 1222, W - 80, 72, 26, GOLD, GOLD2); g.fillStyle = INK; g.textAlign = 'center'; fit(g, I.url, 600, 38, W - 160); g.fillText(I.url, W / 2, 1271); g.font = `400 19px ${FONT}`; g.fillText('Catastro · CC BY 4.0 scne.es, IGN · ' + (I.en ? 'heights are estimates' : 'alturas aproximadas'), W / 2, 1331);
    } finally { film.live(); }
    return new Promise((ok, no) => cv.toBlob(b => b ? ok(b) : no(new Error('picture')), 'image/jpeg', .9));
  }
  const Share = root.Share = { video, card, canVideo: () => canCodec() || canRec(), seconds: SECONDS, busy: false, codec, still };
})(window);
