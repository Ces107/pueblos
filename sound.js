// The sound of the film, made in code. Every note is a house: the size gives the pitch, the place gives left or right, the real years give the rhythm
(function (root) {
  'use strict';
  const BEAT = 60 / 96 / 4, mid = m => 440 * Math.pow(2, (m - 69) / 12), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const CHORDS = [[45, [57, 60, 64, 67, 72, 76, 79, 84]], [41, [53, 57, 60, 65, 69, 72, 76, 81]], [48, [55, 60, 64, 67, 72, 74, 79, 84]], [43, [55, 59, 62, 67, 71, 74, 79, 83]]];
  // score: a list of {t, k: note|knock|bell|low, f, v, p}. births = [{t, size 0..1, pan}], m = marks of the film in seconds
  function score(births, m, leaving) {
    const out = [], slots = new Map(), chord = t => CHORDS[Math.floor(Math.max(0, t) / (BEAT * 16)) % 4];
    for (const b of births) { const s = Math.round(b.t / BEAT); if (!slots.has(s)) { slots.set(s, []); } slots.get(s).push(b); }
    let last = -9; for (const s of [...slots.keys()].sort((a, b) => a - b)) {
      const g = slots.get(s).sort((a, b) => b.size - a.size), n = g.length, t = s * BEAT, c = chord(t)[1], strong = s % 4 === 0, few = n < 2 && s - last < 2 && !strong; if (few) { out.push({ t, k: 'knock', v: .1, p: g[0].pan, f: 900 }); continue; } last = s;
      const voices = Math.min(3, 1 + Math.floor(Math.log2(n + .5) / 2)), v = cl(.16 + .035 * Math.log2(n), .16, .34) * (strong ? 1.15 : .85);
      for (let k = 0; k < voices; k++) { const h = g[Math.floor(k * n / voices)], i = cl(Math.round((1 - h.size) * 6.4 + ((s * 7 + k * 3) % 3) - 1), 0, 7); out.push({ t: t + k * .012, k: 'note', f: mid(c[i]), v: v / Math.sqrt(voices) * (i > 5 ? .8 : 1), p: h.pan }); }
      out.push({ t, k: 'knock', v: cl(.05 + .025 * Math.log2(n), .05, .17), p: g[n >> 1].pan, f: 700 + 500 * (1 - g[0].size) });
    }
    let gone = -9; for (const b of leaving || []) { const t = Math.round(b.t / BEAT * 2) * BEAT / 2; if (t <= gone) { continue; } gone = t; out.push({ t, k: 'knock', v: .07 + .05 * b.size, p: b.pan, f: 620 + 500 * (1 - b.size) }); }
    for (let t = m.pro; t < m.grown; t += BEAT * 16) { const q = Math.round(t / (BEAT * 16)) * BEAT * 16, c = chord(q + .01); out.push({ t: q, k: 'low', f: mid(c[0]), v: .2, p: 0 }); }
    if (m.church) { out.push({ t: m.bell, k: 'bell', f: 392, v: .16, p: -.1 }); out.push({ t: m.lights + .2, k: 'bell', f: 392, v: .15, p: .1 }, { t: m.lights + 2.6, k: 'bell', f: 392, v: .12, p: .1 }); }
    const L = m.lightsEnd - m.lights, H = [84, 79, 88, 76, 81, 72, 79, 74, 76, 84]; for (let i = 0; i < 22; i++) { const u = i / 22, t = m.lights + .15 + L * Math.pow(u, .8); out.push({ t, k: 'note', f: mid(H[i % 10] - (i > 15 ? 12 : 0)), v: .1 + .05 * u, p: ((i * 37) % 11) / 11 - .5 }); }
    const e = m.lightsEnd + .15; [36, 48, 55, 64, 67, 74].forEach((n, i) => out.push({ t: e + i * .07, k: i ? 'note' : 'low', f: mid(n), v: .2, p: (i - 3) * .1 }));
    return out.filter(x => x.t >= 0).sort((a, b) => a.t - b.t);
  }
  function rack(ctx) {   // one room for all of it: a light compressor and a short hall
    const out = ctx.createGain(), comp = ctx.createDynamicsCompressor(), wet = ctx.createGain(), room = ctx.createConvolver(), soft = ctx.createBiquadFilter(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .004; comp.release.value = .2; soft.type = 'lowpass'; soft.frequency.value = 6500; out.gain.value = .9; wet.gain.value = .3;
    const n = Math.floor(ctx.sampleRate * 1.9), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let l = 0, s = 11 + c * 7; for (let i = 0; i < n; i++) { s = (s * 16807) % 2147483647; const w = s / 1073741823 - 1, k = i / n; l += (w - l) * (.5 - .4 * k); d[i] = l * Math.pow(1 - k, 3.2) * (i < 300 ? i / 300 : 1); } } room.buffer = ir;
    soft.connect(comp); soft.connect(room); room.connect(wet); wet.connect(comp); comp.connect(out); out.connect(ctx.destination);
    const nl = Math.floor(ctx.sampleRate * .08), nb = ctx.createBuffer(1, nl, ctx.sampleRate), nd = nb.getChannelData(0); let s = 5; for (let i = 0; i < nl; i++) { s = (s * 16807) % 2147483647; nd[i] = (s / 1073741823 - 1) * Math.pow(1 - i / nl, 5); }
    return { in: soft, out, noise: nb };
  }
  function hit(ctx, R, e, when) {
    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : ctx.createGain(); if (pan.pan) { pan.pan.value = cl(e.p || 0, -.8, .8); } pan.connect(R.in);
    const tone = (f, v, d, type) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(v, when + .004); g.gain.exponentialRampToValueAtTime(.0001, when + d); o.connect(g); g.connect(pan); o.start(when); o.stop(when + d + .02); };
    if (e.k === 'note') { const d = cl(1.5 - e.f / 1500, .5, 1.5); tone(e.f, e.v, d); tone(e.f * 3.93, e.v * .22, d * .22); tone(e.f * 2, e.v * .08, d * .5, 'triangle'); tap(e.v * .35, 1800); }
    else if (e.k === 'low') { tone(e.f, e.v, 2.1); tone(e.f * 2, e.v * .4, 1.3); }
    else if (e.k === 'bell') { for (const [r, v, d] of [[.5, .5, 5], [1, .8, 4], [1.19, .5, 2.8], [1.5, .3, 2], [2, .6, 2.4], [2.52, .22, 1.2], [3.01, .16, .8], [4.1, .1, .4]]) { tone(e.f * r, e.v * v, d); } }
    else { tap(e.v, e.f); }
    function tap(v, f) { const b = ctx.createBufferSource(), q = ctx.createBiquadFilter(), g = ctx.createGain(); b.buffer = R.noise; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = 2.2; g.gain.value = v * 2.2; b.connect(q); q.connect(g); g.connect(pan); b.start(when); }
  }
  function player() {   // follows the clock of the film; silent and free until a tap asks for it
    let ctx = null, R = null, list = [], i = 0, zero = 0, timer = 0, clock = null;
    const feed = () => { const s = clock(); if (s === null || !ctx) { return; } const now = ctx.currentTime; if (Math.abs(now - s - zero) > .09) { zero = now - s; i = list.findIndex(e => e.t >= s); if (i < 0) { i = list.length; } } while (i < list.length && list[i].t < s + .3) { hit(ctx, R, list[i], Math.max(now + .005, zero + list[i].t)); i++; } };
    return {
      set(l) { list = l; i = 0; zero = -1e9; },
      on(getSec) { clock = getSec; if (!ctx) { ctx = new (root.AudioContext || root.webkitAudioContext)(); R = rack(ctx); } ctx.resume(); R.out.gain.cancelScheduledValues(ctx.currentTime); R.out.gain.setTargetAtTime(.9, ctx.currentTime, .05); clearInterval(timer); timer = setInterval(feed, 90); feed(); },
      off() { clearInterval(timer); if (ctx) { R.out.gain.setTargetAtTime(0, ctx.currentTime, .05); setTimeout(() => { if (!timer) { ctx.suspend(); } }, 400); } timer = 0; },
      one(size, pan) { if (timer && ctx) { hit(ctx, R, { k: 'note', f: mid(CHORDS[2][1][cl(Math.round((1 - size) * 7), 0, 7)]), v: .2, p: pan || 0 }, ctx.currentTime + .01); } },
      close() { clearInterval(timer); timer = 0; if (ctx) { ctx.close(); ctx = null; } }
    };
  }
  async function render(list, total) { const rate = 44100, ctx = new (root.OfflineAudioContext || root.webkitOfflineAudioContext)(2, Math.ceil(total * rate), rate), R = rack(ctx); R.out.gain.setValueAtTime(.9, Math.max(0, total - .7)); R.out.gain.linearRampToValueAtTime(0, total); for (const e of list) { if (e.t < total - .05) { hit(ctx, R, e, e.t + .01); } } return ctx.startRendering(); }
  root.TownSound = { score, player, render };
})(window);
