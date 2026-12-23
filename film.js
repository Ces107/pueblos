// The film of a town: which second each house gets, where the camera is, what hour of the day it is, and afterwards the model in your hand.
// The picture of a second is always the same: nothing here depends on the clock of the machine. Calls for other files: film-api.md
(function (root) {
  'use strict';
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = cl((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, k) => a + (b - a) * k, FOV = Math.tan(18 * Math.PI / 180), PRO = 5, STEP = .1;
  const hash = i => { const v = Math.sin(i * 91.7 + 1.3) * 43758.5453; return v - Math.floor(v); };

  // THE ORDER. Seconds under zero: the town of today in colour, then back to 1900, then the whole old map. From zero: down to the oldest houses, and forward to tonight
  const yearOf = b => b.old ? 1900 : b.year;
  function schedule(t, pop) {   // seconds of the film from the years of the data: years with many new houses take longer
    const L = t.list, n = Math.max(1, t.count); let Y0 = 1900; while (Y0 < 1980 && t.before(Y0 + 1) < Math.min(25, n * .3)) { Y0 += 5; }   // young towns begin where there is something to see
    const FY = Y0 + 1, grow = cl(12.5 + 2 * Math.log2(n / 100), 12, 22), W = []; let sum = 0;
    for (let y = FY; y <= 2026; y++) { const k = t.before(y + 1) - t.before(y); sum += .34 / 126 + .66 * Math.sqrt(k / n) / 5; W.push(sum); }
    const g1 = PRO + grow, secOf = y => { if (y <= FY) { return PRO; } if (y >= 2027) { return g1; } const i = Math.floor(y) - FY, a = i ? W[i - 1] : 0; return PRO + grow * (a + (W[i] - a) * (y - Math.floor(y))) / sum; };
    const yearAt = s => { if (s <= PRO) { return Y0 + .99; } if (s >= g1) { return 2026.99; } const k = (s - PRO) / grow * sum; let i = W.findIndex(v => v >= k); if (i < 0) { i = W.length - 1; } const a = i ? W[i - 1] : 0; return Math.min(2026.99, FY + i + (k - a) / (W[i] - a)); };
    // the old heart: the church nearest to the thickest old part, or that part itself
    const old = L.filter(b => b.year && yearOf(b) <= Y0), src = old.length > 12 ? old : L, some = src.length > 700 ? src.filter((b, i) => i % Math.ceil(src.length / 700) === 0) : src; let core = some[0] || L[0] || { x: 0, z: 0 }, top = -1;
    for (const b of some) { let c = 0; for (const o of some) { const d = (o.x - b.x) ** 2 + (o.z - b.z) ** 2; c += Math.exp(-d / 6400); } c *= 1 - .35 * Math.min(1, Math.hypot(b.x, b.z) / t.R); if (c > top) { top = c; core = b; } }
    let heart = [core.x, core.z], church = null; for (const b of L) { if (b.tower && b.mark === 'c' && b.year && yearOf(b) < 1956) { const d = Math.hypot(b.x - heart[0], b.z - heart[1]), v = d - b.area * .08 - (b.how ? 200 : 0); if (d < (b.how ? 420 : 240) && (!church || v < church[1])) { church = [b, v]; } } } if (church) { heart = [church[0].x, church[0].z]; church = church[0]; }
    const born = b => { if (!b.year && !b.old) { return g1 + .3 + hash(b.i) * .8; } if (yearOf(b) <= Y0) { return -50; } return secOf(b.when); };
    const w1 = Math.max(secOf(1925), PRO + .5), w2 = Math.max(secOf(1956.5), w1 + 2.2), w3 = Math.max(secOf(1980), w2 + 2.4); t.timing(born, [w1, w2, w3, 0], heart);
    const first = t.before(Y0 + 1); let people = 0; for (const [y, v] of pop || []) { if (Math.abs(y - Y0) <= 6 && (!people || Math.abs(y - Y0) < people[2])) { people = [y, v, Math.abs(y - Y0)]; } }
    return { grow, g1, secOf, yearAt, heart, church, w: [w1, w2, w3], lights: g1 + 3.3, lightsEnd: g1 + 6.2, total: g1 + 8, from: Y0, first, sparse: first < 90 && (people ? people[1] / Math.max(1, first) > 14 : first < 40 && n > 200) };
  }
  // the opening, for the town or for a house: when each part ends, and which second of the model is on the table
  function opening(F, goal) {
    const E = F.g1 + 2, B = PRO - .02, k5 = u => { u = cl(u, 0, 1); return u * u * u * (u * (6 * u - 15) + 10); }, early = goal && (!goal.year || yearOf(goal) <= F.from), O = goal ? [2.8, early ? 2.7 : 2, 3.2, early ? 0 : 2, 2.9] : [2.5, 2.6, 0, 0, 1.6], len = O.reduce((a, b) => a + b, 0), T = O.map((_, i) => O.slice(0, i + 1).reduce((a, b) => a + b, 0) - len), H = goal && !early ? goal.sec + .06 : B;   // T: the end of each part, the last one is 0
    return { len, T, goal, early, at(s) { if (s >= 0) { return Math.max(s, B); } if (s < T[0]) { return E; } if (s < T[1]) { return mix(E, H, k5((s - T[0]) / O[1])); } if (s < T[2]) { return H; } return O[3] ? mix(H, B, k5((s - T[2]) / O[3])) : B; }, settle(s) { return s < 0 && goal ? 3 * sm(T[1] - .5, T[1], s) * (1 - sm(T[2], T[2] + .3, s)) : 0; }, part(s) { return s < T[0] ? 'today' : s < T[1] ? 'back' : s < T[2] ? 'house' : s < T[3] ? 'back' : s < 0 ? 'map' : s < F.g1 ? 'grow' : 'end'; } };
  }

  const blur = (A, s) => { const n = Math.ceil(s * 2.6), K = []; let w = 0; for (let i = -n; i <= n; i++) { const v = Math.exp(-i * i / (2 * s * s)); K.push(v); w += v; } return A.map((_, i) => { let v = 0; for (let k = -n; k <= n; k++) { v += K[k + n] * A[cl(i + k, 0, A.length - 1)]; } return v / w; }); };
  const far = (A, n, f) => A.map((_, i) => { let m = A[i]; for (let k = -n; k <= n; k++) { m = f(m, A[cl(i + k, 0, A.length - 1)]); } return m; });
  const turnTo = (a, b) => { let d = (b - a) % (2 * Math.PI); if (d > Math.PI) { d -= 2 * Math.PI; } if (d < -Math.PI) { d += 2 * Math.PI; } return a + d; };
  function camera(t, F, O, asp, tight, closeTo) {   // the whole way of the camera, worked out before the film: a row of poses, each with one thing to look at
    const OP = O.len, N = Math.ceil((F.total + OP) / STEP) + 2, L = t.list, byT = [...L].sort((a, b) => a.sec - b.sec), tH = FOV * asp, fit = (r, p) => r * Math.max(.7 / tH, (.55 + .6 * Math.sin(p)) / FOV), at = i => i * STEP - OP, R = t.R;
    const cells = new Map(), tall = (x, z, s) => { let h = 0; const cx = Math.floor(x / 24), cz = Math.floor(z / 24); for (let i = -1; i <= 1; i++) { for (let j = -1; j <= 1; j++) { for (const b of cells.get((cx + i) * 4096 + cz + j) || []) { if (b.sec < s + 1.5) { h = Math.max(h, b.y + (b.peak || b.h + 3)); } } } } return h; }; for (const b of L) { const k = Math.floor(b.x / 24) * 4096 + Math.floor(b.z / 24); if (!cells.has(k)) { cells.set(k, []); } cells.get(k).push(b); }
    const thin = (A, n) => A.length > n ? A.filter((_, i) => i % Math.ceil(A.length / n) === 0) : A;
    F.mass = F.mass || new Map(); const mass = s => {   // where the houses standing at a second are: middle and reach. In a town in two parts the mean point is an empty hill, so the thick part pulls
      const key = Math.round(s * 2); if (F.mass.has(key)) { return F.mass.get(key); } const q = thin(byT.filter(b => b.sec <= s), 900); if (!q.length) { return [60, ...F.heart]; } let mx = 0, mz = 0; for (const b of q) { mx += b.x / q.length; mz += b.z / q.length; } const d = q.map(b => Math.hypot(b.x - mx, b.z - mz)).sort((u, v) => u - v), r = d[Math.floor(d.length * .8)], few = thin(q, 130), wide = 2 * (90 + r * .22) ** 2; let bx = 0, bz = 0, bs = 0; for (const b of few) { let c = 0; for (const o of few) { c += Math.exp(-((o.x - b.x) ** 2 + (o.z - b.z) ** 2) / wide); } c = c ** 6; bx += b.x * c; bz += b.z * c; bs += c; } const o = [r, mix(mx, bx / bs, .8), mix(mz, bz / bs, .8)]; F.mass.set(key, o); return o;
    };
    // the side from which a place is best seen: nothing tall in front, the lower ground at the feet, the light on its face
    const side = (x, z, y, h, r, d, p, now2) => { let best = 0, top = 1e9; const g0 = t.ground(x, z); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, sx = Math.sin(a), sz = Math.cos(a), up = Math.tan(p); let hid = 0, n = 0; for (const [f, g] of [[0, 1], [0, .6], [0, .3], [-.6, .5], [.6, .5]]) { const x0 = x + sz * r * f, z0 = z - sx * r * f, y0 = y + h * g; for (let u = r + 2; u < Math.min(d * .7, 170); u += 4) { const x1 = x0 + sx * u, z1 = z0 + sz * u, yy = y0 + (u - r) * up, k = t.owner(x1, z1), o = k >= 0 ? L[k] : null; if ((o && o.sec <= now2 && o.y + (o.peak || o.h) > yy) || t.ground(cl(x1, -R, R), cl(z1, -R, R)) > yy) { hid++; break; } } n++; }
      const ex = x + sx * d * .8, ez = z + sz * d * .8, out = Math.max(0, Math.hypot(ex, ez) - R * .98) / R, low = (t.ground(cl(ex, -R, R), cl(ez, -R, R)) - g0) / 40; const cost = hid / n * 3 + out * 1.6 + cl(low, -.6, 1.4) - .35 * Math.cos(a + 1.1); if (cost < top) { top = cost; best = a; } } return best; };
    // is the cut edge of the model, or nothing at all, on the lower border of the picture?
    const cutAt = (x, z, d, p, yw) => { const cp = Math.cos(p), sp = Math.sin(p), sy = Math.sin(yw), cy = Math.cos(yw), ex = x + sy * cp * d, ez = z + cy * cp * d, ey = t.ground(cl(x, -R, R), cl(z, -R, R)) + sp * d; if (Math.hypot(ex, ez) < R * .97) { return false; }
      for (const h of [-.95, 0, .95]) { const v = -FOV * .97, dx = -sy * cp - sy * sp * v + cy * tH * h, dz = -cy * cp - cy * sp * v - sy * tH * h, dy = -sp + cp * v, qa = dx * dx + dz * dz, qb = 2 * (ex * dx + ez * dz), qc = ex * ex + ez * ez - (R * .975) ** 2, D = qb * qb - 4 * qa * qc; if (D < 0) { return true; } const u = (-qb - Math.sqrt(D)) / (2 * qa); if (u < 0 || ey + dy * u < t.ground(ex + dx * u, ez + dz * u) + 1) { return true; } } return false; };
    // the way to look at a place: near the turn we are making, with ground under the whole picture and the street side of the slope in front
    const look = (x, z, d, p, want, full) => { let best = want, top = 1e9; const inFront = a => { let n = 0; const fx = x + Math.sin(a) * d * .28, fz = z + Math.cos(a) * d * .28; for (const b of full) { if (Math.hypot(b.x - fx, b.z - fz) < d * .22) { n++; } } return n; }; const g0 = t.ground(cl(x, -R, R), cl(z, -R, R)); for (let i = -12; i < 12; i++) { const a = want + i / 12 * Math.PI, up = [0, .1, .2, .3, .45].findIndex(u => !cutAt(x, z, d, p + u, a)), ex = x + Math.sin(a) * d * .5, ez = z + Math.cos(a) * d * .5, r = Math.hypot(ex, ez), k = r > R * .97 ? R * .97 / r : 1, low = (t.ground(ex * k, ez * k) - g0) / 45, cost = (up < 0 ? 7 : up) * .8 + cl(low, -.5, 1.5) + Math.abs(i) * .16 + (full ? 2.2 / (1 + inFront(a) / 2) : 0); if (cost < top) { top = cost; best = a; } } return best; };
    const K = [], key = (s, x, z, d, p, y) => { K.push({ s, x, z, d, p, y: K.length ? turnTo(K[K.length - 1].y, y) : y }); };
    // 1. today, from its best side
    const hero = F.church || null, whole = R * Math.max(1.075 / tH, 1.13 * tight / FOV), T = O.T, m0 = mass(F.g1 + 2);
    if (O.goal) { const g = closeTo(O.goal, null, asp); key(-OP, g.tx, g.tz, g.dist * 1.25, g.pitch + .1, g.yaw - .16); key(T[0], g.tx, g.tz, g.dist, g.pitch, g.yaw - .04); key(T[1], g.tx, g.tz, g.dist * 1.1, g.pitch, g.yaw + .05); key(T[2], g.tx, g.tz, g.dist * .92, g.pitch - .03, g.yaw + .2); }
    else {
      const hy = hero ? hero.y : t.ground(...F.heart), hh = hero ? (hero.peak || hero.h) : 9, p0 = .4, d0 = cl(Math.max(fit(cl(m0[0] * .55, 62, 125), p0), hh * 3.7), 150, R * 1.5), hx = hero ? hero.x : F.heart[0], hz = hero ? hero.z : F.heart[1], y1 = side(hx, hz, hy, hh, hero ? Math.min(hero.rad, 25) : 8, d0, p0, F.g1 + 2);
      const lift = 0; F.heroYaw = y1; key(-OP, hx, hz, d0 * 1.16, p0 + .05, y1 - .16 + lift); key(T[0], hx, hz, d0, p0, y1 + .05);
    }
    // 2. up over the whole old map, north at the top so that its words can be read, and 3. down to the oldest houses
    key(T[3] + .25, 0, 0, whole, 1.4, 0); key(-.1, 0, 0, whole * .985, 1.4, .03);
    const start = Math.min(150, Math.max(92, 46 / tH * .42)); let y0 = 0, lowest = 1e9; const h0 = t.ground(...F.heart); for (let i = 0; i < 16; i++) { const w = i / 16 * Math.PI * 2, x = F.heart[0] + Math.sin(w) * start, z = F.heart[1] + Math.cos(w) * start, v = t.ground(x, z) - h0 + tall(x, z, 4) * .25 + 5 * Math.cos(w - 2.2); if (Math.hypot(x, z) < R * .95 && v < lowest) { lowest = v; y0 = w; } }
    if (F.sparse) { const m = mass(F.g1), d = Math.min(whole * .8, 2050); key(2.6, mix(F.heart[0], m[1], .3), mix(F.heart[1], m[2], .3), d, 1.05, .2); key(PRO + .6, mix(F.heart[0], m[1], .3), mix(F.heart[1], m[2], .3), d * .9, .95, .34); y0 = .42; }
    else { y0 = look(F.heart[0], F.heart[1], start * 1.55, .5, y0, t.list.filter(b => b.sec < PRO)); const d = Math.max(start * 1.55, F.church ? Math.min(whole * .7, Math.max((F.church.peak || 20) * 4, F.church.rad * 5.5)) : 0); key(3.5, F.heart[0], F.heart[1], d, .34, y0 = turnTo(0, y0)); key(PRO + .2, F.heart[0], F.heart[1], d * 1.04, .37, y0 + .12); y0 += .12; }
    // 4. the town grows: one place at a time, where most is being built in those years
    const n = Math.max(2, Math.round(F.grow / 4.5)), LN = F.grow / n, city = sm(380, 850, R), sg = 2 * cl(R * .17, 50, 115) ** 2; let prev = F.heart, yaw = y0; const spin = Math.min(.5, 2.3 / n);
    for (let k = 0; k < n; k++) {
      const a = PRO + k * LN, b = a + LN, m = mass(b - .3), G = byT.filter(q => q.sec > a - .2 && q.sec < b - .4), q = thin(G, 170); let f = [m[1], m[2]], r = m[0], v = -1; if (G.length > 4) { for (const c of q) { let u = 0; for (const o of q) { u += Math.exp(-((o.x - c.x) ** 2 + (o.z - c.z) ** 2) / sg) * (1 + Math.min(1.5, o.h / 24)); } u *= (1 - .5 * sm(.62, .95, Math.hypot(c.x, c.z) / R)) * (1 - .22 * Math.min(1, Math.hypot(c.x - prev[0], c.z - prev[1]) / R)); if (u > v) { v = u; f = [c.x, c.z]; } } let sx = 0, sz = 0, sw = 0; for (const o of q) { const u = Math.exp(-((o.x - f[0]) ** 2 + (o.z - f[1]) ** 2) / sg); sx += o.x * u; sz += o.z * u; sw += u; } f = [sx / sw, sz / sw]; const D = q.map(o => Math.hypot(o.x - f[0], o.z - f[1])).sort((u, w) => u - w); r = D[Math.floor(D.length * .5)]; }
      const e = .45 + .45 * city, p = mix(.52, .64, k / n), x = mix(m[1], f[0], e), z = mix(m[2], f[1], e), d = fit(mix(cl(m[0], 70, 300 + m[0] * .1), cl(r, 85, 205), .3 + .6 * city), p); prev = f; yaw = look(x, z, d, p, yaw + spin); key(a + (k ? .8 : F.sparse ? 3.1 : 1.7), x, z, d * 1.03, p, yaw - .06); key(b - .55, mix(x, f[0], .3), mix(z, f[1], .3), d * .95, p, yaw + .1);
    }
    // 5. back until the whole model is on the table
    key(F.g1 + 3.4, 0, 0, whole, asp < 1 ? .9 : .66, yaw + .5); key(F.total, 0, 0, whole, asp < 1 ? .9 : .66, yaw + .72);
    const A = { x: [], z: [], d: [], p: [], y: [] }; let j = 0; for (let i = 0; i < N; i++) {
      const s = at(i); while (j < K.length - 2 && K[j + 1].s <= s) { j++; } const a = K[j], b = K[j + 1], u = cl((s - a.s) / (b.s - a.s), 0, 1), slow = Math.hypot(b.x - a.x, b.z - a.z) < a.d * .05 && Math.abs(b.d - a.d) < a.d * .2, e = slow ? u : u * u * u * (u * (6 * u - 15) + 10), way = Math.hypot(b.x - a.x, b.z - a.z) / (a.d + b.d), up = Math.sin(Math.PI * e) * cl(way * .9 - .12, 0, .5), zoom = Math.log(b.d / a.d), w = Math.abs(zoom) > .5 ? (Math.exp(zoom * e) - 1) / (Math.exp(zoom) - 1) : e;   // while it goes away the place moves late, while it comes near it moves early
      A.x.push(mix(a.x, b.x, w)); A.z.push(mix(a.z, b.z, w)); A.d.push(mix(Math.log(a.d), Math.log(b.d), e) + up); A.p.push(mix(a.p, b.p, e)); A.y.push(mix(a.y, b.y, e));
    }
    for (const k of 'xzdpy') { A[k] = blur(A[k], 3.2); }
    const model = A.p.map((_, i) => O.at(at(i))), mapy = i => at(i) > T[2] && at(i) < 2.2, end = i => at(i) > F.g1 - .3;
    // the cut side of the model is not seen before the end: the lower edge of the picture must fall on ground
    const cut = i => cutAt(A.x[i], A.z[i], Math.exp(A.d[i]), A.p[i], A.y[i]);
    for (let pass = 0; pass < 2; pass++) {
      const P0 = A.p.slice(), D0 = A.d.slice(); for (let i = 0; i < N; i += 2) { if (mapy(i) || end(i)) { continue; } let k = 0; while (k++ < 46 && cut(i)) { if (A.p[i] < 1.02 && k % 3) { A.p[i] += .045; } else { A.d[i] -= .035; if (k > 24) { A.x[i] *= .95; A.z[i] *= .95; } } } if (i + 1 < N) { for (const q of 'xzpd') { A[q][i + 1] = k > 1 ? A[q][i] : A[q][i + 1]; } } }
      A.p = blur(far(A.p, 6, Math.max).map((v, i) => mapy(i) || end(i) ? P0[i] : v), 6); A.d = blur(far(A.d, 6, Math.min).map((v, i) => mapy(i) || end(i) ? D0[i] : v), 6); A.x = blur(A.x, 4); A.z = blur(A.z, 4);
    }
    // never through a roof or a hill
    const need = A.p.map((p, i) => { const d = Math.exp(A.d[i]), x = A.x[i] + Math.sin(A.y[i]) * Math.cos(p) * d, z = A.z[i] + Math.cos(A.y[i]) * Math.cos(p) * d; if (Math.hypot(x, z) > R * 1.05) { return p; } const g = Math.max(t.ground(x, z) + 10, tall(x, z, model[i]) + 7) - t.ground(cl(A.x[i], -R, R), cl(A.z[i], -R, R)); return Math.max(p, Math.asin(cl(g / d, 0, .95))); });
    // and never with a hill between the eye and the houses
    let low = 1e9, high = -1e9; for (const b of byT) { const g = t.ground(b.x, b.z); low = Math.min(low, g); high = Math.max(high, g); } for (let a = 0; a < 24; a++) { high = Math.max(high, t.ground(Math.cos(a * .2618) * R * .5, Math.sin(a * .2618) * R * .5)); }
    const hilly = high - low > 18, some = thin(byT, 60);
    for (let i = 0; hilly && i < N; i += 8) {
      const s = model[i], d = Math.exp(A.d[i]), tx = A.x[i], tz = A.z[i], ty = t.ground(tx, tz), near = some.filter(b => b.sec <= s && Math.hypot(b.x - tx, b.z - tz) < d * .3).slice(0, 8); let p = need[i];
      for (let k = 0; k < 5 && p < 1.05; k++, p += .12) { const cx = tx + Math.sin(A.y[i]) * Math.cos(p) * d, cz = tz + Math.cos(A.y[i]) * Math.cos(p) * d, cy = ty + Math.sin(p) * d; let hid = 0; for (const b of [{ x: tx, z: tz, w: 3 }, ...near]) { const gy = t.ground(b.x, b.z) + 5; for (let u = .06; u < .8; u += .1) { const x = b.x + (cx - b.x) * u, z = b.z + (cz - b.z) * u; if (Math.hypot(x, z) > R) { break; } if (t.ground(x, z) > gy + (cy - gy) * u) { hid += b.w || 1; break; } } } if (hid <= near.length * .22) { break; } }
      for (let k = i; k < Math.min(N, i + 8); k++) { need[k] = Math.max(need[k], Math.min(p, 1.05)); }
    }
    A.p = blur(far(need, 9, Math.max).map((v, i) => mapy(i) ? A.p[i] : v), 5);
    A.at = (k, s) => { const u = cl((s + OP) / STEP, 0, N - 1.001), i = Math.floor(u), f = u - i, q = A[k], a0 = q[Math.max(0, i - 1)], b = q[i], c = q[Math.min(N - 1, i + 1)], e = q[Math.min(N - 1, i + 2)]; return b + .5 * f * (c - a0 + f * (2 * a0 - 5 * b + 4 * c - e + f * (3 * (b - c) + e - a0))); };
    A.labels = captions(t, F, O, A, asp); return A;
  }

  const PLAIN = { a: 'Ayuntamiento', b: 'Plaza de toros' };
  function captions(t, F, O, A, asp) {   // one name at a time, when a building stands up or when the camera passes in front of it
    const out = [], top = b => b.y + (b.peak || b.h + 1.5), nameOf = b => /anex|parking|oficina|antigu[oa] ayunt/i.test(b.name || '') ? '' : b.name || PLAIN[b.mark] || '', busy = (a, b) => out.some(l => l.t0 < b + .25 && l.t1 > a - .25), used = new Set(), add = (text, x, y, z, t0, t1, soft) => { out.push({ text, x, y, z, t0, t1, soft }); used.add(text); }, T = O.T;
    if (O.goal) { if (O.street) { const b = O.goal; add(O.street, b.x, b.y + b.h + 1.5, b.z, -O.len + .4, T[2] + .1); out.push({ text: O.street, x: b.x, y: b.y + b.h + 1.5, z: b.z, t0: F.total + 2.6, t1: 1e9 }); } }
    else if (F.church && nameOf(F.church)) { const b = F.church; add(nameOf(b), ...(b.tower ? [b.tower[0], top(b), b.tower[1]] : [b.x, top(b), b.z]), -O.len + .45, T[0] + .15); }
    if (F.church && nameOf(F.church) && !F.sparse) { const b = F.church; out.push({ text: nameOf(b), x: b.tower ? b.tower[0] : b.x, y: top(b), z: b.tower ? b.tower[1] : b.z, t0: 2.9, t1: PRO + .4 }); used.add(nameOf(b)); }
    const inView = (x, z, s) => { const d = Math.exp(A.at('d', s)), dx = x - A.at('x', s), dz = z - A.at('z', s), y = A.at('y', s), u = dx * Math.cos(y) - dz * Math.sin(y), v = dx * Math.sin(y) + dz * Math.cos(y); return Math.abs(u) < d * FOV * asp * .7 && v < d * .2 && v > -d * .5; };
    const rank = { c: 3, a: 4, k: 5, b: 3 }, born = t.list.filter(b => b.mark && nameOf(b) && b.sec > PRO + .3 && b.sec < F.g1 - .5 && !used.has(nameOf(b))).sort((a, b) => (rank[b.mark] - rank[a.mark]) || b.area - a.area);
    for (const b of born) { const a = b.sec + .45, e = a + 1.9; if (used.has(nameOf(b)) || busy(a, e) || e > F.g1 || !inView(b.x, b.z, a) || !inView(b.x, b.z, e)) { continue; } if (b.mark === 'a' && used.has('a')) { continue; } add(nameOf(b), b.x, top(b), b.z, a, e); used.add(b.mark === 'a' ? 'a' : ''); }
    const still = [...t.monuments.filter(e => e.name && 'wvtmlqr'.includes(e.kind)).map(e => ({ n: e.name, x: e.x, y: e.y + e.top + 1, z: e.z, w: 6 })), ...t.list.filter(b => b.mark && nameOf(b) && b.sec < PRO).map(b => ({ n: nameOf(b), x: b.x, y: top(b), z: b.z, w: rank[b.mark] }))].sort((a, b) => b.w - a.w);
    for (const e of still) { if (used.has(e.n)) { continue; } for (let s = PRO + 1.2; s < F.g1 - 2.2; s += .5) { if (!busy(s, s + 1.8) && inView(e.x, e.z, s) && inView(e.x, e.z, s + 1.8)) { add(e.n, e.x, e.y, e.z, s, s + 1.8); break; } } }
    // the last view by day: the main streets and squares
    const S = [...(t.streets || []).slice(0, 3), ...(t.places || []).slice(0, 2)], g = F.g1 + .1; S.slice(0, 4).forEach((e, i) => { out.push({ text: e.name, x: e.x, y: t.ground(e.x, e.z) + 4, z: e.z, t0: g + i * .55, t1: g + 1.7 + i * .55, soft: true }); });
    return out;
  }
  const shown = (A, s) => { const o = []; for (const l of A.labels) { if (s > l.t0 - .3 && s < l.t1 + .3) { const a = sm(l.t0 - .3, l.t0 + .05, s) * (1 - sm(l.t1 - .05, l.t1 + .3, s)); if (a > 0) { o.push({ text: l.text, x: l.x, y: l.y, z: l.z, soft: l.soft, a }); } } } return o; };

  async function open(canvas, id, on) {
    on = on || {};
    // a canvas gives its drawing context once: the second town gets a fresh canvas in the same place
    if (canvas.spent) { const c = canvas.cloneNode(false); c.style.visibility = ''; canvas.replaceWith(c); canvas = c; } canvas.spent = true;
    const say = (k, ...a) => { if (on[k]) { on[k](...a); } };
    const [t, about] = await Promise.all([root.Town.build(canvas, id, k => say('onProgress', k), { name: on.name, at: on.at, shadow: (navigator.deviceMemory || 8) <= 4 ? 1024 : 2048, keep: on.keep }), Promise.race([root.TownData.facts ? root.TownData.facts(id).catch(() => null) : null, new Promise(r => setTimeout(() => r(null), 6000))])]);
    const F = schedule(t, about && (about.popWhole || about.pop)), EXTRA = 4.4; let goal = null, O = opening(F, null), family = []; const ways = new Map(), way = (asp, tight) => { const g = Math.round((tight || 1) * 10) / 10, a = Math.round(asp * 50) / 50, k = a + '/' + g; if (!ways.has(k)) { ways.set(k, camera(t, F, O, a, g, closeTo)); } return ways.get(k); }; const length = () => F.total + (goal ? EXTRA : 0);
    // the graphics card can take the drawing away (little memory): no torn picture, and the page is told so that it can open the town again
    let lost = false; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); if (closed) { return; } lost = true; playing = false; canvas.style.visibility = 'hidden'; if (drum) { drum.off(); } say('onLost', sec); });
    const drum = root.TownSound ? root.TownSound.player() : null;
    let W = 0, H = 0, inset = [0, 0, 0], sec = -O.len, playing = false, phase = 'film', closed = false, frame = 0, last = 0, turn = 0, tip = 0, soundOn = false, forced = false;
    const measure = () => { const r = canvas.getBoundingClientRect(); W = Math.max(1, Math.round(r.width || root.innerWidth)); H = Math.max(1, Math.round(r.height || root.innerHeight)); }; measure();
    const hourAt = s => s < 0 ? mix(.6, .16, sm(-O.len + 1.5, -.5, s)) : s < F.g1 ? .16 + .61 * s / F.g1 : .77 + .19 * sm(F.g1 + 1.2, F.g1 + 6, s), mine = () => way((W - inset[2]) / H, H / Math.max(200, H - inset[0] - inset[1])), fullCam = () => { const A = mine(); return { yaw: A.at('y', F.total) + turn, pitch: A.at('p', F.total), dist: Math.exp(A.at('d', F.total)), tx: 0, tz: 0 }; };
    function view(s, A) {
      const v = still(Math.min(s, F.total), A); if (goal && s < O.T[3]) { v.pick = s < O.T[2] + .8 ? goal : null; v.see = 1 - sm(O.T[2], O.T[2] + .8, s); }
      if (goal && s > F.total - 1) { const u = cl((s - F.total + 1) / (EXTRA - .4), 0, 1), e = u * u * u * (u * (6 * u - 15) + 10), g = closeTo(goal, null), yaw = turnTo(v.yaw, g.yaw); v.tx = mix(v.tx, g.tx, Math.min(1, e * 1.25)); v.tz = mix(v.tz, g.tz, Math.min(1, e * 1.25)); v.dist = v.dist * Math.pow(g.dist / v.dist, e); v.pitch = mix(v.pitch, g.pitch, e); v.yaw = mix(v.yaw, yaw, e); v.dark *= 1 - sm(.1, .8, u); v.hour = mix(v.hour, .6, u); v.sun = v.yaw - .7; v.pick = goal; v.see = sm(.45, .8, u); }
      v.labels = shown(A, s); return v;
    }
    const seenFrom = new Map(), closeTo = (b, yaw, asp) => {   // a house from its street, with room round it; what stands in front is lowered by the model itself
      const free = asp || (W - inset[2]) / H, band = asp ? .62 : cl((H - inset[0] - inset[1]) / H, .3, 1), key = b.i + '/' + Math.round(free * 10) + '/' + Math.round(band * 8); if (seenFrom.has(key)) { return seenFrom.get(key); }
      const size = Math.max(b.rad * 1.7, Math.min(b.h, 40) * 1.25) + 9, dist = cl(Math.max(size / (2 * FOV * free * .62), size / (2 * FOV * band * .55)), 62, 520), f = b.face, want = f ? Math.atan2(f[0], f[1]) : yaw || 0; let best = null, top = 1e9;
      for (const pitch of [.5, .62, .78, 1]) { for (const w of [0, .32, -.32, .6, -.6, Math.PI, Math.PI / 2, -Math.PI / 2]) { const a = want + w, sx = Math.sin(a), sz = Math.cos(a), up = Math.tan(pitch); let hill = 0, busy = 0; for (const e of [-.4, 0, .4]) { for (let u = b.rad * .6; u < Math.min(dist, 150); u += 5) { const x = b.x + sx * u + sz * b.rad * e, z = b.z + sz * u - sx * b.rad * e; if (Math.hypot(x, z) > t.R) { break; } if (t.ground(x, z) > b.y + b.h * .5 + u * up) { hill++; break; } const k = t.owner(x, z), o = k >= 0 && k !== b.i ? t.list[k] : null; if (o && o.y + o.h > b.y + b.h * .3 + u * up) { busy++; break; } } } const cost = hill * 2 + busy * .3 + Math.abs(w) * .7 + (pitch - .5) * 1.5 + (w === 0 ? .06 : 0); if (cost < top) { top = cost; best = { tx: b.x, tz: b.z, dist, pitch, yaw: a }; } } }
      seenFrom.set(key, best); return best;
    };
    function still(s, A) { const m = O.at(s), d = Math.exp(A.at('d', s)); return { sec: m, sun: A.at('y', s) - .95 + .5 * cl(s / F.g1, 0, 1), settle: O.settle(s), yaw: A.at('y', s), pitch: A.at('p', s), dist: d, tx: A.at('x', s), tz: A.at('z', s), hour: hourAt(s), old: 1 - sm(F.w[2], F.w[2] + 4, m), dark: sm(F.g1 + 2.3, F.g1 + 5.2, s), rank: s < F.g1 ? 0 : sm(0, 1, (s - F.lights) / (F.lightsEnd - F.lights)) * 1.02 + (goal && s > F.lights - 1 ? .001 : 0), haze: .16 * sm(-.2, 2.5, s) * (1 - sm(PRO - 1, PRO + 7, s)) * Math.pow(t.R / d, 2) * .5 }; }
    t.face(mine().at('y', F.total));

    // ---------- the model in your hand: every value slides to where it is asked to be; when all have arrived nothing is drawn
    const now = { bare: 0, see: 0, sun: 0, yaw: 0, pitch: .7, dist: 1000, tx: 0, tz: 0, sec: F.g1 + 2, dark: 0, settle: 0, hour: .7, old: 0, rank: 0 }, to = Object.assign({}, now); let spin = 0, trip = null, plan = null;
    const lim = () => { const far = Math.exp(mine().at('d', F.total)) * 1.12; to.dist = cl(to.dist, 38, far); to.pitch = cl(to.pitch, .14, 1.5); const r = Math.hypot(to.tx, to.tz), m = t.R * .96; if (r > m) { to.tx *= m / r; to.tz *= m / r; } };
    function free() { if (phase === 'free') { return; } const A = view(sec, mine()); Object.assign(now, { yaw: A.yaw + turn, pitch: cl(A.pitch + tip, .14, 1.5), dist: A.dist, tx: A.tx, tz: A.tz, sec: A.sec, see: A.see || 0, sun: A.sun + turn, dark: A.dark, settle: 0, hour: A.hour, old: A.old, rank: A.rank }); if (sec > F.g1 + 2.6) { now.settle = 3; } Object.assign(to, now); turn = tip = 0; phase = 'free'; playing = false; }
    function day() { to.dark = 0; to.rank = 0; to.hour = .68; to.old = 1 - sm(F.w[2], F.w[2] + 4, to.sec); }
    const nearSec = () => phase === 'free' ? now.sec : O.at(sec);
    const state = () => { const s = nearSec(), y = F.yearAt(s), film = phase !== 'free'; return { year: plan && !film ? 1956.5 : y, count: t.before(plan && !film ? 1957 : y), sec: film ? sec : s, playing, phase, part: film ? O.part(sec) : 'free', house: goal, dark: film ? sm(F.g1 + 2.3, F.g1 + 5.2, sec) * (goal && sec > F.total - 1 ? 1 - sm(.1, .8, (sec - F.total + 1) / (EXTRA - .4)) : 1) : now.dark, soundOn, layer: t.layer(s, where[0], where[1]), photos: t.has.today ? 'ok' : t.has.done ? 'failed' : 'coming', ended: film ? sec >= length() - .05 : true }; }; let where = F.heart;
    // ---------- quality follows the phone: fewer points when frames come late
    const LV = [[2, 2048], [1.6, 1536], [1.3, 1024], [1.05, 1024], [.85, 0]]; let lv = (navigator.deviceMemory || 8) <= 4 ? 1 : 0, sum = 0, cnt = 0; const ratio = () => Math.min(LV[lv][0], root.devicePixelRatio || 1); t.shadows(LV[lv][1]);
    const watch = ms => { if (ms > 250) { return; } sum += ms; if (++cnt >= 24) { const m = sum / cnt; sum = cnt = 0; if (m > 27 && lv < LV.length - 1) { lv += m > 60 && lv < 3 ? 2 : 1; t.shadows(LV[lv][1]); } } };

    function step(time) {
      frame = 0; if (closed || forced) { return; } const raw = time - last, dt = cl(raw / 1000, 0, .05); last = time; let more = false, v;
      if (phase === 'film') { if (playing) { sec = Math.min(length(), sec + dt); more = true; if (raw > 0) { watch(raw); } } v = view(sec, mine()); if (v.pick || goal) { t.mark(v.pick || null); } v.yaw += turn; v.pitch = cl(v.pitch + tip, .14, 1.45); if (playing && sec >= length()) { playing = false; free(); say('onEnd'); } }
      if (phase === 'free') {
        if (trip) { trip.k = Math.min(1, trip.k + dt / trip.time); const e = trip.k * trip.k * trip.k * (trip.k * (6 * trip.k - 15) + 10), a = trip.a, b = trip.b, up = Math.sin(Math.PI * e) * trip.up; now.tx = mix(a.tx, b.tx, e); now.tz = mix(a.tz, b.tz, e); now.yaw = mix(a.yaw, b.yaw, e); now.pitch = mix(a.pitch, b.pitch, e); now.dist = Math.exp(mix(Math.log(a.dist), Math.log(b.dist), e) + up); Object.assign(to, { tx: now.tx, tz: now.tz, yaw: now.yaw, pitch: now.pitch, dist: now.dist }); if (trip.k >= 1) { trip = null; } else { more = true; } }
        if (spin && !fingers.size) { to.yaw += spin * dt; spin *= Math.exp(-dt * 3.2); if (Math.abs(spin) < .02) { spin = 0; } more = true; }
        const g = 1 - Math.exp(-dt * 14), slow = 1 - Math.exp(-dt * 2.6); for (const k of ['yaw', 'pitch', 'dist', 'tx', 'tz']) { const d = to[k] - now[k], e = k === 'dist' ? now.dist * 4e-4 : k[0] === 't' ? now.dist * 2e-4 : 2e-4; if (Math.abs(d) > e) { now[k] += d * g; more = true; } else { now[k] = to[k]; } }
        to.see = t.chosen && to.dist < 700 ? 1 : 0; for (const k of ['dark', 'rank', 'hour', 'old', 'see', 'sun', 'bare']) { const d = to[k] - now[k]; if (Math.abs(d) > .002) { now[k] += d * slow; more = true; } else { now[k] = to[k]; } }
        const d = to.sec - now.sec; if (Math.abs(d) > .004) { const s = d * (1 - Math.exp(-dt * 9)); now.sec += s; now.settle = Math.max(0, now.settle - Math.abs(s)); more = true; } else { now.sec = to.sec; if (now.settle < 3) { now.settle = Math.min(3, now.settle + dt); more = true; } }
        if (plan && (t.chosen !== plan || Math.abs(to.sec - F.w[2] + .02) > .1 || to.dist > t.R * 1.6)) { plan = null; to.bare = 0; } v = Object.assign({}, now, { haze: 0, plan: !!plan && now.bare > .5 });
      }
      for (let i = 0; i < 3; i++) { const d = inset[i] - seen[i]; if (Math.abs(d) > .5) { seen[i] += d * (1 - Math.exp(-dt * 6)); more = true; } else { seen[i] = inset[i]; } }
      v.ratio = ratio(); v.shift = (seen[1] - seen[0]) / 2 / H; v.side = seen[2] / 2 / W; v.top = seen[0] / H; v.foot = seen[1] / H; v.left = seen[2] / W; v.ui = 1; if (t.ripen(dt * 1.2)) { more = true; } where = [v.tx, v.tz]; t.draw(W, H, v); say('onTick', state()); if (more) { need(); }
    }
    const seen = [0, 0, 0];
    const need = () => { if (!frame && !closed && !forced && !lost) { if (performance.now() - last > 120) { last = performance.now(); } frame = requestAnimationFrame(step); } };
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

    const size1 = b => ({ size: cl(Math.sqrt(b.area) / 34, 0, 1), pan: cl(b.x / t.R, -1, 1) * .7 });
    // o = seconds of the opening that are in it. Going back, the houses leave: the same knocks, fewer and softer
    const births = (k, o) => t.list.filter(b => b.year && b.sec > 0).map(b => ({ t: (b.sec + o) / k, ...size1(b) })), leaving = (k, o) => { if (!o) { return []; } const out = [], hop = STEP / 2; let last = O.at(-o); const L = [...t.list].filter(b => b.year && b.sec > 0).sort((a, b) => b.sec - a.sec); let i = 0; for (let s = -o; s < 0; s += hop) { const m = O.at(s); if (m < last) { let n = 0; while (i < L.length && L[i].sec > m) { if (n++ < 1) { out.push({ t: (s + o) / k, ...size1(L[i]) }); } i++; } last = m; } } return out; }, marksOf = (k, o) => ({ pro: (PRO + o) / k, grown: (F.g1 + o) / k, bell: (o ? .5 : .7) / k, church: !!F.church, lights: (F.lights + o) / k, lightsEnd: (F.lightsEnd + o) / k }), tune = (k, o) => root.TownSound.score(births(k, o), marksOf(k, o), leaving(k, o));
    const retune = () => { if (drum) { drum.set(tune(1, O.len)); } }; retune();
    // the houses of the family: the film follows the first
    function follow(h, more) { const g = h ? find(h) : null; if (goal && goal !== g) { t.lamp(goal); } if (g !== goal || (more && more.street !== O.street)) { goal = g; const at0 = phase === 'film' && !playing && sec <= -O.len + .05; O = opening(F, goal); O.street = more && more.street || ''; ways.clear(); if (goal) { t.lamp(goal, 0); } if (at0) { sec = -O.len; } retune(); } }
    const find = h => typeof h === 'string' ? t.list.find(b => b.ref === h) || null : h;
    const api = {
      town: t, plan: F, get duration() { return length(); }, get sec() { return nearSec(); }, get playing() { return playing; }, get soundOn() { return soundOn; }, get level() { return lv; }, state, yearAt: F.yearAt, secOf: F.secOf, view, way,
      play() { forced = false; phase = 'film'; sec = -O.len; turn = tip = 0; spin = 0; trip = null; playing = true; t.mark(null); last = performance.now(); need(); }, pause() { playing = false; need(); }, resume() { if (phase === 'film' && sec < length()) { playing = true; need(); } },
      get opening() { return O.len; }, seek(s) { phase = 'film'; sec = cl(s, -O.len, length()); need(); }, skip() { sec = F.total; phase = 'film'; free(); day(); need(); say('onEnd'); },
      setYear(y) { free(); if (now.dark) { day(); } to.sec = y >= 2026.5 ? F.g1 + 2 : F.secOf(y) + .02; to.old = 1 - sm(F.w[2], F.w[2] + 4, to.sec); need(); },
      setInset(a, b, c) { if (!ways.size || sec < .05 - O.len) { [a || 0, b || 0, c || 0].forEach((v, i) => { seen[i] = v; }); } inset = [a || 0, b || 0, c || 0]; t.face(mine().at('y', F.total)); need(); }, setEnd(h, more) { follow(h, more); need(); }, setHomes(L) { family = (L || []).map(find).filter(Boolean); t.family(family); if (family.length) { follow(family[0]); } need(); }, canvas, near: t.near, mark(b) { t.mark(find(b)); need(); }, clearPick() { t.mark(null); need(); }, whole() { free(); day(); fly(fullCam(), 1.6, 0); },
      goTo(h, o) { const b = find(h); if (!b) { return null; } free(); day(); if (plan) { plan = null; to.bare = 0; to.sec = F.g1 + 2; } if (to.sec < b.sec) { to.sec = F.g1 + 2; } t.mark(b); const p = Object.assign({}, closeTo(b, now.yaw)); p.yaw = turnTo(now.yaw, p.yaw); to.sun = turnTo(now.sun, p.yaw - .7); if (o && o.fly === false) { trip = null; Object.assign(now, p); Object.assign(to, p); need(); } else { fly(p, 2.4); } return b; },
      // the place of a house in the photo of 1956, straight from above, with its outline of today in gold: whoever looks can tell whether it was already there
      photo56(h) { const b = find(h); if (!b || !t.has.y56) { return false; } free(); day(); t.mark(b); to.sec = F.w[2] - .02; to.old = 1; to.bare = 1; plan = b; const d = cl(b.rad * 12 + 170, 240, 460); fly({ tx: b.x, tz: b.z, dist: d, pitch: 1.5, yaw: turnTo(now.yaw, 0) }, 1.8, 0); return true; },
      sound(v) { soundOn = !!v; if (!drum) { return; } if (v) { drum.on(() => phase === 'film' && playing ? sec + O.len : null); } else { drum.off(); } },
      frame(s, w, h, total, o) {
        o = o || {}; forced = true; cancelAnimationFrame(frame); frame = 0; const from = o.opening ? O.len : 0, all = length() + from, q = cl(s / (total || all), 0, 1) * all - from, A = way(w / h, o.tight || 1.35), v = view(q, A), m = v.sec, up = w < h; t.ripen(1); t.mark(v.pick || null); t.face(A.at('y', F.total)); v.ratio = 1; v.ui = (up ? w / 360 : h / 640) * (o.ui || 1); v.shift = o.shift || 0; v.top = o.top !== undefined ? o.top : 0; if (o.names === false) { v.labels = []; } v.ltop = o.safe ? o.safe[0] : up && v.shift < 0 ? .3 : .03; v.foot = o.safe ? o.safe[1] : up ? .1 : .03; t.draw(w, h, v);
        const y = F.yearAt(m); return { sec: q, year: y, count: t.before(y), dark: v.dark, layer: t.layer(m, v.tx, v.tz), part: O.part(q) };
      },
      live() { forced = false; t.mark(null); t.face(mine().at('y', F.total)); last = performance.now(); need(); },
      audio(total, o) { const from = o && o.opening ? O.len : 0, all = length() + from, k = all / (total || all); return root.TownSound.render(tune(k, from), total || all); },
      close() { closed = true; cancelAnimationFrame(frame); root.removeEventListener('resize', size); for (const [k, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['contextmenu', menu], ['wheel', wheel]]) { canvas.removeEventListener(k, f); } if (drum) { drum.close(); } t.close(); }
    };
    api.seek(-O.len); return api;
  }
  root.Film = { open };
})(window);
