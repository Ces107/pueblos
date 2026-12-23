// The film of a town: which second each house gets, where the camera is, what hour of the day it is, and afterwards the model in your hand.
// The picture of a second is always the same: nothing here depends on the clock of the machine. Calls for other files: film-api.md
(function (root) {
  'use strict';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k, FOV = Math.tan(18 * Math.PI / 180), PRO = 5, STEP = .1;
  const hash = i => { const v = Math.sin(i * 91.7 + 1.3) * 43758.5453; return v - Math.floor(v); };

  function schedule(t) {   // seconds of the film from the years of the data: years with many new houses take longer
    const L = t.list, n = Math.max(1, t.count); let Y0 = 1900; while (Y0 < 1980 && t.before(Y0 + 1) < Math.min(25, n * .3)) { Y0 += 5; }   // young towns begin where there is something to see
    const FY = Y0 + 1, grow = cl(13.5 + 2.3 * Math.log2(n / 100), 13, 26), W = []; let sum = 0;
    for (let y = FY; y <= 2026; y++) { const k = t.before(y + 1) - t.before(y); sum += .34 / 126 + .66 * Math.sqrt(k / n) / 5; W.push(sum); }
    const g1 = PRO + grow, secOf = y => { if (y <= FY) { return PRO; } if (y >= 2027) { return g1; } const i = Math.floor(y) - FY, a = i ? W[i - 1] : 0; return PRO + grow * (a + (W[i] - a) * (y - Math.floor(y))) / sum; };
    const yearAt = s => { if (s <= PRO) { return Y0 + .99; } if (s >= g1) { return 2026.99; } const k = (s - PRO) / grow * sum; let i = W.findIndex(v => v >= k); if (i < 0) { i = W.length - 1; } const a = i ? W[i - 1] : 0; return Math.min(2026.99, FY + i + (k - a) / (W[i] - a)); };
    // the old heart: the church nearest to the thickest old part, or that part itself
    const old = L.filter(b => b.year && b.year <= Y0), src = old.length ? old : L, some = src.length > 700 ? src.filter((b, i) => i % Math.ceil(src.length / 700) === 0) : src; let core = some[0] || L[0] || { x: 0, z: 0 }, top = -1;
    for (const b of some) { let c = 0; for (const o of some) { const d = (o.x - b.x) ** 2 + (o.z - b.z) ** 2; c += Math.exp(-d / 6400); } c *= 1 - .35 * Math.min(1, Math.hypot(b.x, b.z) / t.R); if (c > top) { top = c; core = b; } }
    let heart = [core.x, core.z], church = null; for (const b of L) { if (b.tower && b.year && b.year < 1956) { const d = Math.hypot(b.x - heart[0], b.z - heart[1]); if (d < 240 && (!church || d - b.area * .08 < church[1])) { church = [b, d - b.area * .08]; } } } if (church) { heart = [church[0].x, church[0].z]; church = church[0]; }
    const far = Math.max(60, ...old.map(b => Math.hypot(b.x - heart[0], b.z - heart[1])));
    const born = b => { if (!b.year) { return g1 + .3 + hash(b.i) * .8; } if (b.year <= Y0) { return .8 + 3.4 * Math.pow(Math.hypot(b.x - heart[0], b.z - heart[1]) / far, .62) + hash(b.i) * .35; } return secOf(b.when); };
    const w1 = Math.max(secOf(1925), PRO + .5), w2 = Math.max(secOf(1956.5), w1 + 2.4), w3 = Math.max(secOf(1980), w2 + 2.6); t.timing(born, [w1, w2, w3, 0], heart);
    return { grow, g1, secOf, yearAt, heart, church, w: [w1, w2, w3], lights: g1 + 2.2, lightsEnd: g1 + 5.4, total: g1 + 7.4, from: Y0 };
  }

  const blur = (A, s) => { const n = Math.ceil(s * 2.6), K = []; let w = 0; for (let i = -n; i <= n; i++) { const v = Math.exp(-i * i / (2 * s * s)); K.push(v); w += v; } return A.map((_, i) => { let v = 0; for (let k = -n; k <= n; k++) { v += K[k + n] * A[cl(i + k, 0, A.length - 1)]; } return v / w; }); };
  function camera(t, F, asp, tight) {   // the whole way of the camera, worked out before the film from where and when the town grew
    const N = Math.ceil(F.total / STEP) + 2, L = t.list, byT = [...L].sort((a, b) => a.sec - b.sec), tH = FOV * asp, A = { x: [], z: [], d: [], p: [], y: [] }, fit = (r, p) => r * Math.max(.7 / tH, (.55 + .6 * Math.sin(p)) / FOV);
    const cells = new Map(), tall = (x, z, s) => { let h = 0; const cx = Math.floor(x / 24), cz = Math.floor(z / 24); for (let i = -1; i <= 1; i++) { for (let j = -1; j <= 1; j++) { for (const b of cells.get((cx + i) * 4096 + cz + j) || []) { if (b.sec < s + 1.5) { h = Math.max(h, b.y + (b.peak || b.h + 3)); } } } } return h; }; for (const b of L) { const k = Math.floor(b.x / 24) * 4096 + Math.floor(b.z / 24); if (!cells.has(k)) { cells.set(k, []); } cells.get(k).push(b); }
    // the busiest moment: the camera goes down to it
    let peak = 0, pn = 0, a = 0; for (let e = 0; e < byT.length; e++) { while (byT[e].sec - byT[a].sec > 1.6) { a++; } if (byT[a].sec > PRO + 3 && byT[e].sec < F.g1 - 2.5 && e - a > pn) { pn = e - a; peak = (byT[a].sec + byT[e].sec) / 2; } }
    let spot = F.spot || null; if (!spot && pn > 14 && t.R > 300) { const g = byT.filter(b => Math.abs(b.sec - peak) < 1.3); let best = -1; for (const b of g.length > 150 ? g.filter((_, i) => i % Math.ceil(g.length / 150) === 0) : g) { if (Math.hypot(b.x, b.z) > t.R * .72) { continue; } let c = 0; for (const o of g) { c += Math.exp(-((o.x - b.x) ** 2 + (o.z - b.z) ** 2) / 9000); } if (c > best) { best = c; spot = F.spot = [b.x, b.z]; } } }
    let j = 0, k0 = 0, R1 = 0; const seen = []; let r = 0, mx = F.heart[0], mz = F.heart[1];
    const start = Math.min(150, Math.max(92, 46 / tH * .42)); let y0 = 0, lowest = 1e9; const h0 = t.ground(...F.heart); for (let i = 0; i < 16; i++) { const w = i / 16 * Math.PI * 2, x = F.heart[0] + Math.sin(w) * start, z = F.heart[1] + Math.cos(w) * start, v = t.ground(x, z) - h0 + tall(x, z, 4) * .25 + 5 * Math.cos(w - 2.2); if (Math.hypot(x, z) < t.R * .95 && v < lowest) { lowest = v; y0 = w; } }
    for (let i = 0; i < N; i++) {
      const s = i * STEP; while (j < byT.length && byT[j].sec <= s) { seen.push(byT[j++]); }
      if (i % 10 === 0 && F.mid && F.mid[i]) { [r, mx, mz] = F.mid[i]; } else if (i % 10 === 0 && seen.length) { const q = seen.length > 900 ? seen.filter((_, n) => n % Math.ceil(seen.length / 900) === 0) : seen; mx = mz = 0; for (const b of q) { mx += b.x / q.length; mz += b.z / q.length; } const d = q.map(b => Math.hypot(b.x - mx, b.z - mz)).sort((u, v) => u - v); r = d[Math.floor(d.length * .8)];
        // where the houses really are: in a town in two parts the mean point is an empty hill
        const few = q.length > 130 ? q.filter((_, n) => n % Math.ceil(q.length / 130) === 0) : q, wide = 2 * (90 + r * .22) ** 2; let bx = 0, bz = 0, bs = 0; for (const b of few) { let c = 0; for (const o of few) { c += Math.exp(-((o.x - b.x) ** 2 + (o.z - b.z) ** 2) / wide); } c = c ** 6; bx += b.x * c; bz += b.z * c; bs += c; } if (bs) { mx = mix(mx, bx / bs, .8); mz = mix(mz, bz / bs, .8); } (F.mid = F.mid || [])[i] = [r, mx, mz]; }
      while (k0 < byT.length && byT[k0].sec < s - 1.5) { k0++; } let gx = 0, gz = 0, gn = 0; for (let q = k0; q < byT.length && byT[q].sec < s + 2; q += 1 + (byT.length >> 11)) { gx += byT[q].x; gz += byT[q].z; gn++; }
      const u = sm(2.6, PRO + 4, s), f = gn > 3 ? mix(.14, .7, sm(500, 1000, t.R)) * u * (1 - sm(F.g1 - 2, F.g1, s)) : 0; let x = mix(F.heart[0], mx, u), z = mix(F.heart[1], mz, u); if (f) { x = mix(x, gx / gn, f); z = mix(z, gz / gn, f); }
      const dive = 1 - sm(.1, 3.7, s); let p = mix(.24, .56, sm(3, PRO + 7, s)) + (.7) * dive, d = mix(start * Math.pow(cl(t.R * 1.7, 520, 1050) / start, dive), fit(cl(r, 70, 300 + r * .1), p), u * u * (3 - 2 * u)); R1 = Math.max(R1, d);
      if (spot) { const b = sm(peak - 3, peak - .3, s) * (1 - sm(peak + .8, peak + 3.8, s)); d *= 1 - .52 * b; x = mix(x, spot[0], b * .8); z = mix(z, spot[1], b * .8); p = mix(p, .42, b); }
      const e = sm(F.g1 - .6, F.g1 + 4.6, s), end = t.R * Math.max(1.075 / tH, 1.13 * tight / FOV); d = d * Math.pow(end / d, e); x *= 1 - e; z *= 1 - e; p = mix(p, asp < 1 ? .9 : .66, e);
      A.x.push(x); A.z.push(z); A.d.push(Math.log(d)); A.p.push(p); A.y.push(y0 + 2.5 * (s / F.total) + .35 * Math.sin(s / F.total * Math.PI));
    }
    for (const k of 'xz') { A[k] = blur(blur(A[k], 12), 8); } A.d = blur(A.d, 9); A.p = blur(A.p, 9);
    // never through a roof or a hill
    const need = A.p.map((p, i) => { const d = Math.exp(A.d[i]), x = A.x[i] + Math.sin(A.y[i]) * Math.cos(p) * d, z = A.z[i] + Math.cos(A.y[i]) * Math.cos(p) * d; if (Math.hypot(x, z) > t.R * 1.05) { return p; } const g = Math.max(t.ground(x, z) + 10, tall(x, z, i * STEP) + 7) - t.ground(cl(A.x[i], -t.R, t.R), cl(A.z[i], -t.R, t.R)); return Math.max(p, Math.asin(cl(g / d, 0, .95))); });
    // and never with a hill between the eye and the houses
    let low = 1e9, high = -1e9; for (const b of byT) { const g = t.ground(b.x, b.z); low = Math.min(low, g); high = Math.max(high, g); } for (let a = 0; a < 24; a++) { high = Math.max(high, t.ground(Math.cos(a * .2618) * t.R * .5, Math.sin(a * .2618) * t.R * .5)); }
    const hilly = high - low > 18, some = byT.length > 60 ? byT.filter((_, i) => i % Math.ceil(byT.length / 60) === 0) : byT;
    for (let i = 0; hilly && i < N; i += 8) {
      const s = i * STEP, d = Math.exp(A.d[i]), tx = A.x[i], tz = A.z[i], ty = t.ground(tx, tz), near = some.filter(b => b.sec <= s && Math.hypot(b.x - tx, b.z - tz) < d * .3).slice(0, 8); let p = need[i];
      for (let k = 0; k < 5 && p < 1.05; k++, p += .12) { const cx = tx + Math.sin(A.y[i]) * Math.cos(p) * d, cz = tz + Math.cos(A.y[i]) * Math.cos(p) * d, cy = ty + Math.sin(p) * d; let hid = 0; for (const b of [{ x: tx, z: tz, w: 3 }, ...near]) { const gy = t.ground(b.x, b.z) + 5; for (let u = .06; u < .8; u += .1) { const x = b.x + (cx - b.x) * u, z = b.z + (cz - b.z) * u; if (Math.hypot(x, z) > t.R) { break; } if (t.ground(x, z) > gy + (cy - gy) * u) { hid += b.w || 1; break; } } } if (hid <= near.length * .22) { break; } }
      for (let k = i; k < Math.min(N, i + 8); k++) { need[k] = Math.max(need[k], Math.min(p, 1.05)); }
    }
    A.p = blur(need.map((_, i) => { let m = 0; for (let k = -9; k <= 9; k++) { m = Math.max(m, need[cl(i + k, 0, N - 1)]); } return m; }), 5);
    A.at = (k, s) => { const u = cl(s / STEP, 0, N - 1.001), i = Math.floor(u), f = u - i, q = A[k], a0 = q[Math.max(0, i - 1)], b = q[i], c = q[Math.min(N - 1, i + 1)], e = q[Math.min(N - 1, i + 2)]; return b + .5 * f * (c - a0 + f * (2 * a0 - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a0))); };
    A.peak = spot ? peak : 0; return A;
  }

  async function open(canvas, id, on) {
    on = on || {};
    // a canvas gives its drawing context once: the second town gets a fresh canvas in the same place
    if (canvas.spent) { const c = canvas.cloneNode(false); canvas.replaceWith(c); canvas = c; } canvas.spent = true;
    const say = (k, ...a) => { if (on[k]) { on[k](...a); } };
    const t = await root.Town.build(canvas, id, k => say('onProgress', k), { name: on.name, at: on.at, shadow: (navigator.deviceMemory || 8) <= 4 ? 1024 : 2048, keep: on.keep });
    const F = schedule(t), ways = new Map(), way = (asp, tight) => { const g = Math.round((tight || 1) * 10) / 10, a = Math.round(asp * 50) / 50, k = a + '/' + g; if (!ways.has(k)) { ways.set(k, camera(t, F, a, g)); } return ways.get(k); }, EXTRA = 4.4; let goal = null; const length = () => F.total + (goal ? EXTRA : 0);
    const drum = root.TownSound ? root.TownSound.player() : null;
    let W = 0, H = 0, inset = [0, 0, 0], sec = 0, playing = false, phase = 'film', closed = false, frame = 0, last = 0, turn = 0, tip = 0, soundOn = false, forced = false;
    const measure = () => { const r = canvas.getBoundingClientRect(); W = Math.max(1, Math.round(r.width || root.innerWidth)); H = Math.max(1, Math.round(r.height || root.innerHeight)); }; measure();
    const hourAt = s => s < F.g1 ? .05 + .72 * s / F.g1 : .77 + .19 * sm(F.g1, F.g1 + 5, s), mine = () => way((W - inset[2]) / H, H / Math.max(200, H - inset[0] - inset[1])), fullCam = () => { const A = mine(); return { yaw: A.at('y', F.total) + turn, pitch: A.at('p', F.total), dist: Math.exp(A.at('d', F.total)), tx: 0, tz: 0 }; };
    function view(s, A) { const v = still(Math.min(s, F.total), A); if (goal && s > F.total - 1) { const u = cl((s - F.total + 1) / (EXTRA - .4), 0, 1), e = u * u * u * (u * (6 * u - 15) + 10), g = closeTo(goal, v.yaw); v.tx = mix(v.tx, g.tx, Math.min(1, e * 1.25)); v.tz = mix(v.tz, g.tz, Math.min(1, e * 1.25)); v.dist = v.dist * Math.pow(g.dist / v.dist, e); v.pitch = mix(v.pitch, g.pitch, e); v.yaw = mix(v.yaw, g.yaw, e); v.dark *= 1 - sm(.1, .8, u); v.hour = mix(v.hour, .68, u); v.pick = goal; v.sec = s; } return v; }
    const seenFrom = new Map(), closeTo = (b, yaw) => {   // from the side where nothing taller stands in front
      const key = b.i + '/' + Math.round(yaw * 4), dist = cl(b.rad * 5 + b.h * 3 + 70, 90, 420); if (seenFrom.has(key)) { return seenFrom.get(key); } let best = null, top = 1e9;
      const pts = [[0, 1], [-.5, 1], [.5, 1], [0, .55], [-.45, .5], [.45, .5]], roof = b.y + b.h;
      for (const pitch of [.72, .95, 1.2]) { for (let i = 0; i < 16; i++) { const w = i / 16 * Math.PI * 2 - Math.PI, a = yaw + .5 + w, sx = Math.sin(a), sz = Math.cos(a), up = Math.tan(pitch); let hid = 0;
        for (const [f, g] of pts) { const x0 = b.x + sz * b.rad * f, z0 = b.z - sx * b.rad * f, y0 = b.y + b.h * g + .5; for (let u = 1.5; u < 160; u += 2.5) { const x = x0 + sx * u, z = z0 + sz * u, y = y0 + u * up, k = t.owner(x, z), o = k >= 0 && k !== b.i ? t.list[k] : null; if ((o && o.y + o.h > y) || (y < roof + 60 && t.ground(x, z) > y)) { hid++; break; } } }
        const cost = hid * .8 + Math.abs(w) * .25 + (pitch - .72) * 1.6; if (cost < top) { top = cost; best = { tx: b.x, tz: b.z, dist, pitch, yaw: a }; } } }
      seenFrom.set(key, best); return best;
    };
    function still(s, A) { return { sec: s, yaw: A.at('y', s), pitch: A.at('p', s), dist: Math.exp(A.at('d', s)), tx: A.at('x', s), tz: A.at('z', s), hour: hourAt(s), old: 1 - sm(F.w[2], F.w[2] + 4, s), dark: sm(F.g1 + .8, F.g1 + 4.6, s), rank: sm(0, 1, (s - F.lights) / (F.lightsEnd - F.lights)) * 1.02, haze: .16 * (1 - sm(PRO - 1, PRO + 7, s)) * Math.pow(t.R / Math.exp(A.at('d', s)), 2) * .5 }; }
    t.face(mine().at('y', F.total));

    // ---------- the model in your hand: every value slides to where it is asked to be; when all have arrived nothing is drawn
    const now = { yaw: 0, pitch: .7, dist: 1000, tx: 0, tz: 0, sec: F.g1 + 2, dark: 0, settle: 0, hour: .7, old: 0, rank: 0 }, to = Object.assign({}, now); let spin = 0, trip = null;
    const lim = () => { const far = Math.exp(mine().at('d', F.total)) * 1.12; to.dist = cl(to.dist, 38, far); to.pitch = cl(to.pitch, .14, 1.5); const r = Math.hypot(to.tx, to.tz), m = t.R * .96; if (r > m) { to.tx *= m / r; to.tz *= m / r; } };
    function free() { if (phase === 'free') { return; } const A = view(sec, mine()); Object.assign(now, { yaw: A.yaw + turn, pitch: cl(A.pitch + tip, .14, 1.5), dist: A.dist, tx: A.tx, tz: A.tz, sec, dark: A.dark, settle: 0, hour: A.hour, old: A.old, rank: A.rank }); if (sec > F.g1 + 2.6) { now.settle = 3; } Object.assign(to, now); turn = tip = 0; phase = 'free'; playing = false; }
    function day() { to.dark = 0; to.rank = 0; to.hour = .68; to.old = 1 - sm(F.w[2], F.w[2] + 4, to.sec); }
    const nearSec = () => phase === 'free' ? now.sec : sec;
    const state = () => { const s = nearSec(), y = F.yearAt(s); let c = t.before(y); if (s < PRO) { c = oldBy(s); } return { year: y, count: c, sec: s, playing, phase, dark: phase === 'free' ? now.dark : view(s, mine()).dark, soundOn, layer: layer(s), ended: s >= F.total - .05 }; };
    const oldS = t.list.filter(b => b.year && b.year <= F.from).map(b => b.sec).sort((a, b) => a - b), oldBy = s => { let a = 0, e = oldS.length; while (a < e) { const m = (a + e) >> 1; if (oldS[m] <= s) { a = m + 1; } else { e = m; } } return a; };

    const layer = s => s > F.w[2] + 1.2 && t.has.today ? 'today' : s > F.w[1] + .5 && t.has.y56 ? 'y1956' : s > F.w[0] + .6 && t.has.map ? 'map' : t.has.drawn ? 'drawn' : t.has.map ? 'map' : '';
    // ---------- quality follows the phone: fewer points when frames come late
    const LV = [[2, 2048], [1.6, 1536], [1.3, 1024], [1.05, 1024], [.85, 0]]; let lv = (navigator.deviceMemory || 8) <= 4 ? 1 : 0, sum = 0, cnt = 0; const ratio = () => Math.min(LV[lv][0], root.devicePixelRatio || 1); t.shadows(LV[lv][1]);
    const watch = ms => { if (ms > 250) { return; } sum += ms; if (++cnt >= 24) { const m = sum / cnt; sum = cnt = 0; if (m > 27 && lv < LV.length - 1) { lv += m > 60 && lv < 3 ? 2 : 1; t.shadows(LV[lv][1]); } } };

    function step(time) {
      frame = 0; if (closed || forced) { return; } const raw = time - last, dt = cl(raw / 1000, 0, .05); last = time; let more = false, v;
      if (phase === 'film') { if (playing) { sec = Math.min(length(), sec + dt); more = true; if (raw > 0) { watch(raw); } } v = view(sec, mine()); if (v.pick) { t.mark(v.pick); } v.yaw += turn; v.pitch = cl(v.pitch + tip, .14, 1.45); if (playing && sec >= length()) { playing = false; free(); say('onEnd'); } }
      if (phase === 'free') {
        if (trip) { trip.k = Math.min(1, trip.k + dt / trip.time); const e = trip.k * trip.k * trip.k * (trip.k * (6 * trip.k - 15) + 10), a = trip.a, b = trip.b, up = Math.sin(Math.PI * e) * trip.up; now.tx = mix(a.tx, b.tx, e); now.tz = mix(a.tz, b.tz, e); now.yaw = mix(a.yaw, b.yaw, e); now.pitch = mix(a.pitch, b.pitch, e); now.dist = Math.exp(mix(Math.log(a.dist), Math.log(b.dist), e) + up); Object.assign(to, { tx: now.tx, tz: now.tz, yaw: now.yaw, pitch: now.pitch, dist: now.dist }); if (trip.k >= 1) { trip = null; } else { more = true; } }
        if (spin && !fingers.size) { to.yaw += spin * dt; spin *= Math.exp(-dt * 3.2); if (Math.abs(spin) < .02) { spin = 0; } more = true; }
        const g = 1 - Math.exp(-dt * 14), slow = 1 - Math.exp(-dt * 2.6); for (const k of ['yaw', 'pitch', 'dist', 'tx', 'tz']) { const d = to[k] - now[k], e = k === 'dist' ? now.dist * 4e-4 : k[0] === 't' ? now.dist * 2e-4 : 2e-4; if (Math.abs(d) > e) { now[k] += d * g; more = true; } else { now[k] = to[k]; } }
        for (const k of ['dark', 'rank', 'hour', 'old']) { const d = to[k] - now[k]; if (Math.abs(d) > .002) { now[k] += d * slow; more = true; } else { now[k] = to[k]; } }
        const d = to.sec - now.sec; if (Math.abs(d) > .004) { const s = d * (1 - Math.exp(-dt * 9)); now.sec += s; now.settle = Math.max(0, now.settle - Math.abs(s)); more = true; } else { now.sec = to.sec; if (now.settle < 3) { now.settle = Math.min(3, now.settle + dt); more = true; } }
        v = Object.assign({}, now, { haze: 0 });
      }
      for (let i = 0; i < 3; i++) { const d = inset[i] - seen[i]; if (Math.abs(d) > .5) { seen[i] += d * (1 - Math.exp(-dt * 6)); more = true; } else { seen[i] = inset[i]; } }
      v.ratio = ratio(); v.shift = (seen[1] - seen[0]) / 2 / H; v.side = seen[2] / 2 / W; v.top = seen[0] / H; v.left = seen[2] / W; t.draw(W, H, v); say('onTick', state()); if (more) { need(); }
    }
    const seen = [0, 0, 0];
    const need = () => { if (!frame && !closed && !forced) { if (performance.now() - last > 120) { last = performance.now(); } frame = requestAnimationFrame(step); } };
    t.at = y => { const s = y >= 2026.5 ? F.g1 + 2 : F.secOf(y) + .02; return { sec: s, settle: 3, hour: .68, old: 1 - sm(F.w[2], F.w[2] + 4, s) }; };   // for whoever draws one year by hand
    t.onpicture = need; const size = () => { measure(); if (phase === 'free') { lim(); } need(); }; root.addEventListener('resize', size);

    // ---------- fingers: far away you turn the table, close by you walk over the town; two fingers zoom, twist and tilt
    const fingers = new Map(); let moved = 0, two = null, downAt = 0, lastTap = 0, grab = null;
    const at = e => { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left) / W * 2 - 1, 1 - (e.clientY - r.top) / H * 2]; };
    const pan = (dx, dy) => { const k = 2 * FOV * now.dist / H, s = Math.max(.35, Math.sin(now.pitch)), c = Math.cos(now.yaw), n = Math.sin(now.yaw); to.tx -= (dx * c + dy / s * n) * k; to.tz -= (-dx * n + dy / s * c) * k; };
    const pair = () => { const [a, b] = [...fingers.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), a: Math.atan2(b[1] - a[1], b[0] - a[0]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
    const down = e => { try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* made by a test */ } fingers.set(e.pointerId, [e.clientX, e.clientY]); if (fingers.size === 1) { moved = 0; downAt = performance.now(); spin = 0; } two = fingers.size === 2 ? pair() : null; grab = e.button === 2 || e.shiftKey ? 'turn' : null; };
    const move = e => { const p = fingers.get(e.pointerId); if (!p) { return; } const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); fingers.set(e.pointerId, [e.clientX, e.clientY]); if (moved < 6) { return; }
      if (phase === 'film') { turn -= dx * .005; tip = cl(tip + dy * .003, -.5, .8); need(); return; }
      if (trip) { trip = null; } if (now.dark > .01 || to.dark) { day(); }
      if (fingers.size === 2 && two) { const q = pair(); to.dist *= two.d / Math.max(20, q.d); let a = q.a - two.a; if (a > Math.PI) { a -= 2 * Math.PI; } if (a < -Math.PI) { a += 2 * Math.PI; } to.yaw += a; const near = 1 - sm(.7, 1.5, now.dist / t.R); pan((q.x - two.x) * (.25 + .75 * near), 0); to.pitch += (q.y - two.y) * .004; two = q; }
      else if (fingers.size === 1) { const far = grab === 'turn' ? 1 : sm(1.1, 2.2, now.dist * Math.min(1, W / H * 1.6) / t.R); if (far > 0) { to.yaw -= dx * .0062 * far; to.pitch += dy * .0045 * far; spin = mix(spin, -dx * .0062 * far * 60, .35); } if (far < 1) { pan(dx * (1 - far), dy * (1 - far)); } }
      lim(); need(); };
    const up = e => { if (!fingers.delete(e.pointerId)) { return; } two = null; if (fingers.size) { return; } if (performance.now() - downAt < 450 && moved < 9 && e.type === 'pointerup') { spin = 0; tap(e); } else if (spin) { need(); } };
    function tap(e) {
      if (phase === 'film') { if (on.tapFilm) { on.tapFilm(); return; } if (playing) { api.pause(); return; } }
      const [x, y] = at(e), n = performance.now(), b = t.pick(x, y, nearSec()); if (n - lastTap < 320) { const q = t.floor(x, y); if (q) { free(); day(); fly({ tx: q[0], tz: q[1], dist: Math.max(60, now.dist * .45) }, .7, 0); } lastTap = 0; return; } lastTap = n;
      free(); if (now.dark) { day(); } t.mark(b); if (b && drum) { drum.one(cl(Math.sqrt(b.area) / 34, 0, 1), cl(b.x / t.R, -.7, .7)); } need(); say('onPick', b);
    }
    const wheel = e => { e.preventDefault(); if (phase === 'film') { if (playing && sec < F.total) { return; } free(); } day(); trip = null; const k = Math.exp(cl(e.deltaY, -240, 240) * .0011), q = k < 1 ? t.floor(...at(e)) : null; if (q) { to.tx = mix(q[0], to.tx, k); to.tz = mix(q[1], to.tz, k); } to.dist *= k; lim(); need(); };
    const menu = e => e.preventDefault(); canvas.style.touchAction = 'none'; for (const [k, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['contextmenu', menu]]) { canvas.addEventListener(k, f); } canvas.addEventListener('wheel', wheel, { passive: false });
    function fly(b, time, up2) { const a = { yaw: now.yaw, pitch: now.pitch, dist: now.dist, tx: now.tx, tz: now.tz }, w = Object.assign({}, a, b); trip = { a, b: w, k: 0, time, up: up2 === undefined ? cl(Math.hypot(w.tx - a.tx, w.tz - a.tz) / Math.max(200, a.dist + w.dist) * .8, 0, .7) : up2 }; need(); }

    const births = k => t.list.filter(b => b.year).map(b => ({ t: b.sec / k, size: cl(Math.sqrt(b.area) / 34, 0, 1), pan: cl(b.x / t.R, -1, 1) * .7 })), marksOf = k => ({ pro: PRO / k, grown: F.g1 / k, bell: .7 / k, church: !!F.church, lights: F.lights / k, lightsEnd: F.lightsEnd / k });
    if (drum) { drum.set(root.TownSound.score(births(1), marksOf(1))); }
    const find = h => typeof h === 'string' ? t.list.find(b => b.ref === h) || null : h;
    const api = {
      town: t, plan: F, get duration() { return length(); }, get sec() { return nearSec(); }, get playing() { return playing; }, get soundOn() { return soundOn; }, get level() { return lv; }, state, yearAt: F.yearAt, secOf: F.secOf, view, way,
      play() { forced = false; phase = 'film'; sec = 0; turn = tip = 0; spin = 0; trip = null; playing = true; t.mark(null); last = performance.now(); need(); }, pause() { playing = false; need(); }, resume() { if (phase === 'film' && sec < length()) { playing = true; need(); } },
      seek(s) { phase = 'film'; sec = cl(s, 0, length()); need(); }, skip() { sec = F.total; phase = 'film'; free(); day(); need(); say('onEnd'); },
      setYear(y) { free(); if (now.dark) { day(); } to.sec = y >= 2026.5 ? F.g1 + 2 : F.secOf(y) + .02; to.old = 1 - sm(F.w[2], F.w[2] + 4, to.sec); need(); },
      setInset(a, b, c) { if (!ways.size || sec < .05) { [a || 0, b || 0, c || 0].forEach((v, i) => { seen[i] = v; }); } inset = [a || 0, b || 0, c || 0]; t.face(mine().at('y', F.total)); need(); }, setEnd(h) { goal = h ? find(h) : null; }, canvas, near: t.near, mark(b) { t.mark(find(b)); need(); }, clearPick() { t.mark(null); need(); }, whole() { free(); day(); fly(fullCam(), 1.6, 0); },
      goTo(h, o) { const b = find(h); if (!b) { return null; } free(); day(); if (to.sec < b.sec) { to.sec = F.g1 + 2; } t.mark(b); const p = closeTo(b, now.yaw); if (o && o.fly === false) { trip = null; Object.assign(now, p); Object.assign(to, p); need(); } else { fly(p, 2.4); } return b; },
      sound(v) { soundOn = !!v; if (!drum) { return; } if (v) { drum.on(() => phase === 'film' && playing ? sec : null); } else { drum.off(); } },
      frame(s, w, h, total, o) { forced = true; cancelAnimationFrame(frame); frame = 0; const q = cl(s / (total || length()), 0, 1) * length(), A = way(w / h, o && o.tight || 1.35), v = view(q, A); t.mark(v.pick || null); t.face(A.at('y', F.total)); v.ratio = 1; v.shift = o && o.shift || 0; v.top = o && o.top !== undefined ? o.top : 0; t.draw(w, h, v); const y = F.yearAt(q); return { sec: q, year: y, count: q < PRO ? oldBy(q) : t.before(y), dark: v.dark, layer: layer(q) }; },
      live() { forced = false; t.mark(null); t.face(mine().at('y', F.total)); last = performance.now(); need(); },
      audio(total) { const k = length() / (total || length()); return root.TownSound.render(root.TownSound.score(births(k), marksOf(k)), total || length()); },
      close() { closed = true; cancelAnimationFrame(frame); root.removeEventListener('resize', size); for (const [k, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['contextmenu', menu], ['wheel', wheel]]) { canvas.removeEventListener(k, f); } if (drum) { drum.close(); } t.close(); }
    };
    api.seek(0); return api;
  }
  root.Film = { open };
})(window);
