/* Scenes 6-10: office, city, storm, Earth, open futures */
(() => {
const T = THREE, { C, v, ss, out, pop, lerp, clamp, rng } = F, PI = Math.PI, TAU = PI * 2;

/* ================= 6. office: people as a unit chart ================= */
F.scenes.push({ id: 'jobs', bg: C.mint, anchor: v(-3.3, 6.35, 1.45), a: .34, make() {
  const S = F.stage(C.mint, 13, [-4, 8, 9]), R = rng(21), FL = 4, ND = 6, FH = 2.05, W = 11.4, D = 3;
  S.add(F.mesh(new T.PlaneGeometry(300, 300).rotateX(-PI / 2), '#7fc4af', 0, -.2, 0));
  for (let f = 0; f <= FL; f++) S.add(F.box(W + .3, .16, D + .2, C.white, 0, f * FH - .08, 0)); S.add(F.box(W, FL * FH, .12, '#c5e6db', 0, FL * FH / 2, -D / 2)); for (const x of [-W / 2, W / 2]) S.add(F.box(.18, FL * FH, D, C.navy, x, FL * FH / 2, 0));
  const back = F.many(new T.BoxGeometry(1, 1, .04), F.toon('#a5d6c6'), FL * ND, false); for (let i = 0; i < FL * ND; i++) back.put(i, -4.55 + (i % ND) * 1.82, Math.floor(i / ND) * FH + 1.2, -D / 2 + .08, 1.2, 1, 1); S.add(back);
  S.add(new T.Mesh(new T.SphereGeometry(.34, 40, 28), F.flat(C.pink)).translateX(-3.3).translateY(6.35 + 2.2 - 2.2).translateZ(1.45));
  const n = FL * ND, all = n + 7, geoB = new T.CapsuleGeometry(.2, .34, 6, 16), geoH = new T.SphereGeometry(.15, 22, 16), bodies = F.many(geoB, F.toon('#ffffff'), all), heads = F.many(geoH, F.toon('#ffffff'), all), desks = F.many(new T.BoxGeometry(1.15, .07, .62), C.copper, n), legs = F.many(new T.BoxGeometry(1.0, .62, .06), '#c06f37', n), mons = F.many(new T.BoxGeometry(.62, .4, .05), C.navy, n);
  S.add(bodies, heads, desks, legs, mons); const skins = ['#f0c4a0', '#a8623f', '#7a4128', '#d9a074'], pos = [], leave = [2, 9, 15, 22], cw = [];
  for (let i = 0; i < n; i++) { const x = -4.55 + (i % ND) * 1.82, y = Math.floor(i / ND) * FH; pos.push([x, y]); desks.put(i, x, y + .7, .35, 1); legs.put(i, x, y + .36, .2, 1); mons.put(i, x + .1, y + .96, .42, 1); bodies.tint(i, leave.includes(i) ? C.plum : C.navy); heads.tint(i, skins[Math.floor(R() * 4)]); }
  for (let j = 0; j < 7; j++) { pos.push([-4.6 + j * 1.53, FL * FH]); bodies.tint(n + j, C.coral); heads.tint(n + j, skins[j % 4]); }
  /* the lamp world sits on the front edge of the top floor */
  /* forecast: software agents, drawn as extra windows of work */
  const panes = []; for (let i = 0; i < n; i++) { const [x, y] = pos[i], s = [], w = .5, h = .34, mk = (cx, cy, cz, k) => { s.push(...F.poly([v(cx - w * k, cy - h * k, cz), v(cx + w * k, cy - h * k, cz), v(cx + w * k, cy + h * k, cz), v(cx - w * k, cy + h * k, cz)], true)); for (let l = 0; l < 3; l++) { const yy = cy + h * k * (.5 - l * .45); s.push(cx - w * k * .75, yy, cz, cx + w * k * (.2 + R() * .55), yy, cz); } }; mk(x + .18, y + 1.52, .75, .86); if (i % 2) mk(x - .5, y + 1.32, .98, .52); const m = F.ink(s, { color: C.navy, width: 2.1, wob: .01, spread: .3 }); panes.push(m); S.add(m); }
  const fl5 = F.ink([...F.boxEdges(W + .3, .1, D + .2, 0, FL * FH + .05, 0), ...F.boxEdges(W + .1, FH, D, 0, FL * FH + FH / 2 + .1, 0)], { color: C.navy, width: 2.6, wob: .03 }); S.add(fl5);
  return { scene: S, tick(s) {
      for (let i = 0; i < all; i++) { let [x, y] = pos[i], k = 1, z = -.38, rx = 0, dy = 0; const bob = Math.sin(s * 2 + i * 1.7) * .012;
        if (i < n) { const l = leave.indexOf(i); if (l >= 0) { const q = clamp((s - 8.3 - l * .45) / 1.5); x += (i % ND < 3 ? -1 : 1) * q * q * 7.5; z = lerp(z, -.95, Math.min(1, q * 4)); dy = Math.abs(Math.sin(q * 26)) * .06; k = q >= .98 ? 0 : 1; if (Math.abs(x) > W / 2 + .3) y = Math.max(-.2, y - (Math.abs(x) - W / 2 - .3) ** 2 * 3), k *= y > 0.02 ? 1 : ss(0, .3, 1 - q); } }
        else { const j = i - n; k = pop(9.6 + j * .28, 10.7 + j * .28, s); z = .35; dy = .08; }
        bodies.put(i, x, y + dy + .52 * (i < n ? 1.18 : 1) + bob, z, k); heads.put(i, x, y + dy + (i < n ? 1.13 : 1.03) + bob, z + .02, k); }
      panes.forEach((m, i) => m.draw(ss(5 + (i * 7 % n) * .11, 6.1 + (i * 7 % n) * .11, s))); fl5.draw(ss(7.6, 9.6, s)); },
    shot: s => ({ t: v(0, lerp(4.2, 5.15, ss(6, 10, s)), 0), d: lerp(21, 24.5, ss(6, 10, s)), az: lerp(-.42, -.2, ss(0, 14, s)), el: .13 }),
    labels: [{ p: () => v(0, FL * FH + 2.4, 0), h: '<b>4 leave, 7 arrive</b><small>each figure is about 24 million jobs</small>', at: 10.6, to: 14, cls: 'up dark' }] };
} });

/* ================= 7. city ================= */
F.scenes.push({ id: 'streets', bg: C.plum, anchor: v(.0, 7.35, 0), a: .85, make() {
  const S = F.stage(C.plum, 34, [-6, 9, 4]), R = rng(33), P = 7, N = 7, RW = 2.7; S.userData.sun.color.set('#ffd9c4');
  S.add(F.mesh(new T.PlaneGeometry(600, 600).rotateX(-PI / 2), '#38193a', 0, 0, 0));
  const bl = [], win = [], pal = ['#7a4468', '#8f5273', '#653763', '#a8627a', '#c9806f'], plots = [];
  for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const cx = i * P, cz = j * P; plots.push([cx, cz]); const c0 = Math.hypot(i, j), m = R() < .35 ? 1 : 2; if (!i && !j) { bl.push([0, 0, 3.6, 6.4, 3.6, 3]); continue; } if (R() < .07) continue;
    for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const w = (P - RW - .5) / m - .25, h = (.9 + R() * 2.3) * (1 + 2.9 * Math.exp(-c0 * c0 / 9) * R()); bl.push([cx + (a - (m - 1) / 2) * (w + .25), cz + (b - (m - 1) / 2) * (w + .25), w, h, w, Math.floor(R() * 5)]); } }
  const B = F.many(new T.BoxGeometry(1, 1, 1), F.toon('#ffffff'), bl.length); bl.forEach(([x, z, w, h, d, c], i) => { B.put(i, x, h / 2, z, w, h, d); B.tint(i, pal[c]); const nx = Math.max(2, Math.floor(w / .55)), ny = Math.floor(h / .62); for (let u = 0; u < nx; u++) for (let y = 0; y < ny; y++) { const px = (u + .5) / nx - .5; if (R() < .4) win.push([x + px * w * .88, .5 + y * .62, z + d / 2 + .012, 0, R()]); if (R() < .4) win.push([x + w / 2 + .012, .5 + y * .62, z + px * d * .88, PI / 2, R()]); } }); S.add(B);
  const lots = F.many(new T.BoxGeometry(P - RW, .12, P - RW), '#55294f', plots.length); plots.forEach(([x, z], i) => lots.put(i, x, .06, z, 1)); S.add(lots);
  const wn = F.many(new T.PlaneGeometry(.24, .32), F.flat('#ffffff'), win.length, false); win.forEach(([x, y, z, r, q], i) => { wn.put(i, x, y, z, 1, 1, 1, r); wn.tint(i, q < .7 ? '#ffd873' : q < .9 ? '#ffb45e' : '#fff3cf'); }); S.add(wn);
  S.add(new T.Mesh(new T.SphereGeometry(.85, 40, 28), F.flat(C.mint)).translateY(7.35), F.cyl(.9, 1.1, .5, C.white, 0, 6.6, 0));
  /* traffic keeps right; robotaxis are white with a yellow beacon */
  const nc = 300, taxi = 60, cars = F.many(new T.BoxGeometry(1, 1, 1), F.toon('#ffffff'), nc), tops = F.many(new T.BoxGeometry(1, 1, 1), F.toon('#ffffff'), nc), beac = F.many(new T.CylinderGeometry(.09, .09, .14, 12), F.flat(C.yellow), taxi, false), data = []; S.add(cars, tops, beac);
  for (let i = 0; i < nc; i++) { const lane = i < 26 ? Math.floor(R() * 4) - 2 : Math.floor(R() * (2 * N + 1)) - N, dir = R() < .5 ? 1 : -1, ax = R() < .5; data.push([ax, (lane + .5) * P + dir * .55 * (ax ? 1 : -1), dir, R() * 105, 2 + R() * 1.1]); const c = i < taxi ? C.white : ['#8f6d9a', '#6f5080', '#a583a8'][i % 3]; cars.tint(i, c); tops.tint(i, i < taxi ? '#2b1a3a' : '#2b1530'); }
  const at = (i, s) => { const [ax, l, dir, o, sp] = data[i], L = 105, p = ((((o + dir * s * sp) % L) + L) % L) - L / 2; return ax ? [p, l, dir > 0 ? 0 : PI] : [l, p, dir > 0 ? -PI / 2 : PI / 2]; };
  /* forecast: many more routes, running to the edges */
  const routes = []; for (let r = 0; r < 30; r++) { let i = Math.floor(R() * 5) - 2, j = Math.floor(R() * 5) - 2, d = R() < .5 ? 0 : 1; const sx = r % 2 ? 1 : -1, sz = r % 4 < 2 ? 1 : -1, p = []; const pt = () => v((i + .5) * P, .16, (j + .5) * P); p.push(pt()); while (Math.abs(i) < N && Math.abs(j) < N && p.length < 16) { if (d) i += sx; else j += sz; if (R() < .45) d = 1 - d; p.push(pt()); } const o = ((r % 5) - 2) * .16; p.forEach(q => { q.x += o; q.z += o; }); const m = F.ink(F.poly(p), { color: r % 3 ? '#ffe9b0' : C.white, width: 2.6, wob: .03, spread: .15, fog: C.plum }); routes.push(m); S.add(m); }
  const cs = []; for (let i = 0; i < 26; i++) { const m = F.ink([...F.boxEdges(1.85, .56, .95, 0, .4, 0), ...F.boxEdges(1, .4, .8, 0, .8, 0)], { color: C.white, width: 2.2, wob: .015 }); cs.push(m); S.add(m); }
  /* label a white car that is near the middle of the shot and not hidden behind a building */
  const clear = (x, z) => { for (let k = .5; k < 14; k += .4) { const px = x + k * .37, py = .8 + k * .7, pz = z + k * .61; if (bl.some(([bx, bz, w, h, d]) => Math.abs(px - bx) < w / 2 && Math.abs(pz - bz) < d / 2 && py < h)) return false; } return true; };
  let now = 0, star = 0, best = 1e9; for (let i = 0; i < taxi; i++) { let c = 0; for (const q of [3.8, 4.6, 5.4, 6.2, 7]) { const [x, z] = at(i, q); c += Math.hypot(x - 2, z - 4) + (clear(x, z) ? 0 : 9); } if (c < best) { best = c; star = i; } }
  return { scene: S, tick(s) { now = s;
      for (let i = 0; i < nc; i++) { const [x, z, r] = at(i, s); if (i >= taxi && i < taxi + 26) { const m = cs[i - taxi]; m.position.set(x, 0, z); m.rotation.y = r; } cars.put(i, x, .38, z, 1.75, .5, .85, r); tops.put(i, x, .74, z, .95, .36, .74, r); if (i < taxi) beac.put(i, x, 1.02, z, 1.5); }
      const u = ss(7, 9, s); cs.forEach((m, i) => m.draw(ss(6.8 + i * .08, 7.8 + i * .08, s))); for (let i = taxi; i < taxi + 26; i++) cars.tint(i, new T.Color('#8f6d9a').lerp(new T.Color('#d8a9b4'), u)); routes.forEach((m, i) => m.draw(ss(6.2 + i * .12, 9.4 + i * .12, s))); },
    shot: s => ({ t: v(1, 1.5, lerp(3, 3.5, ss(0, 14, s))), d: lerp(36, 58, ss(5.6, 11, s)), az: .62 - s * .022, el: lerp(.74, .84, ss(5.6, 11, s)) }),
    labels: [{ p: () => { const [x, z] = at(star, now); return v(x - 1, 1, z + .6); }, h: 'White cars: nobody driving', at: 4, to: 7.6, cls: 'left' }] };
} });

/* ================= 8. storm ================= */
F.scenes.push({ id: 'storm', bg: C.ocean, anchor: v(-7.6, .42, -3.2), a: .3, make() {
  const S = F.stage(C.ocean, 24, [-5, 9, 5]), R = rng(17);
  S.add(F.mesh(new T.PlaneGeometry(400, 400).rotateX(-PI / 2), '#0f86ab', 0, -.3, 0));
  /* coast on the left, extruded in steps */
  const coast = []; for (let i = 0; i <= 40; i++) { const z = -26 + i * 1.3; coast.push([-6.2 + Math.sin(i * .55) * 1.1 + Math.sin(i * 1.7 + 1) * .5 + (z + 3) * .16, z]); }
  [[0, .42, '#e9cf96'], [1.1, .7, '#d9b673'], [3.4, 1.15, '#7da36a'], [6.4, 1.9, '#5f8a57']].forEach(([in_, h, c], q) => { const s = new T.Shape(); s.moveTo(-60, 30); coast.forEach(([x, z], i) => s.lineTo(x - in_ - Math.sin(i * (.8 + q * .3)) * .3 * q, -z)); s.lineTo(-60, -30); const g = new T.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }); g.rotateX(-PI / 2); S.add(F.mesh(g, c, 0, -.32, 0)); });
  S.add(new T.Mesh(new T.SphereGeometry(.3, 32, 20), F.flat(C.plum)).translateX(-7.6).translateY(.42).translateZ(-3.2)); const town = F.many(new T.BoxGeometry(1, 1, 1), C.white, 46); for (let i = 0; i < 46; i++) { const a = R() * TAU, r = .5 + R() * 1.1, h = .2 + R() * .45; town.put(i, -7.75 + Math.cos(a) * r * .7, .38 + h / 2, -3.2 + Math.sin(a) * r, .17, h, .17); } S.add(town);
  /* the cyclone: spiral arms, eyewall, counter-clockwise */
  const st = new T.Group(); S.add(st); const n = 1900, puffs = F.many(new T.IcosahedronGeometry(1, 2), F.toon('#ffffff'), n), pd = [];
  for (let i = 0; i < n; i++) { let r, a, sz, y; if (i < 210) { a = R() * TAU; r = .78 + R() * .5; sz = .2 + R() * .2; y = .55 + R() * .75; } else { const arm = i % 5, k = Math.pow(R(), .72); r = 1.2 + k * 6.6; a = arm / 5 * TAU - Math.log(r / 1.1) * 1.75 + (R() - .5) * (.42 + .55 * (1 - k)); sz = (.42 - .25 * k) * (.5 + R() * .8); y = .62 * (1 - k) + R() * .28 + .12; } pd.push([a, r, sz, y]); puffs.tint(i, r > 5.2 ? '#d5eef3' : R() < .25 ? '#dff1f4' : '#ffffff'); } st.add(puffs);
  /* track: x is distance to go. Five days = 11.5 units */
  const c0 = v(4.6, 0, 4.4), dir = v(-7.6, 0, -3.2).sub(c0), L = dir.length(); dir.normalize(); const nrm = v(-dir.z, 0, dir.x), pt = (k, o) => c0.clone().addScaledVector(dir, k * L).addScaledVector(nrm, o + Math.sin(k * PI) * -.9).setY(1.05 - .35 * k), past = []; for (let i = 0; i < 14; i++) { const k = -.06 - i * .055; past.push(F.ball(.13, C.navy, ...c0.clone().addScaledVector(dir, k * L).addScaledVector(nrm, Math.sin(k * 3) * -.9).setY(.1).toArray())); } S.add(...past);
  const KM = 3.1 / 370, cone = km => { const a = [], b = [], c = []; for (let i = 0; i <= 30; i++) { const k = i / 30, w = km * KM * Math.pow(k, 1.15); a.push(pt(k, w)); b.push(pt(k, -w)); } for (let i = 0; i <= 14; i++) { const g = i / 14 * PI - PI / 2, w = km * KM; c.push(pt(1, 0).addScaledVector(nrm, -Math.sin(g) * w).addScaledVector(dir, Math.cos(g) * w)); } return [...F.poly(a), ...F.poly(c), ...F.poly(b)]; };
  const wide = F.ink(cone(370), { color: C.navy, width: 2.4, wob: .015, dash: 11, spread: .3 }), tight = F.ink(cone(230), { color: C.white, width: 4, wob: .02, spread: .3 }), ens = [];
  S.add(wide, tight); for (let i = 0; i < 18; i++) { const o = (R() + R() - 1) * 230 * KM * 1.05, w = (R() - .5) * .7, p = []; for (let j = 0; j <= 26; j++) { const k = j / 26; p.push(pt(k, o * Math.pow(k, 1.2) + Math.sin(k * 5 + i) * w * k * .6)); } const m = F.ink(F.poly(p), { color: '#ffd9a0', width: 1.6, wob: .02, spread: .08 }); m.position.y = .02; ens.push(m); S.add(m); }
  return { scene: S, tick(s) { const a = -s * .5; st.position.copy(c0).addScaledVector(dir, -1.2 + ss(0, 13, s) * 1.2); puffs.rotation.y = -a * .9; for (let i = 0; i < n; i++) { const p = pd[i], g = p[0] - s * .55 / (1 + p[1] * .5) * (p[1] < 1.4 ? 1.6 : 0); puffs.put(i, Math.cos(g) * p[1], p[3], Math.sin(g) * p[1], p[2], p[2] * .62, p[2]); }
      wide.draw(ss(3.4, 5.4, s)); tight.draw(ss(5.6, 7.8, s)); ens.forEach((m, i) => m.draw(ss(7 + i * .1, 9.4 + i * .1, s))); },
    shot: s => ({ t: v(-.3, 0, .2), d: lerp(29.5, 32, ss(4, 12, s)), az: .3 - s * .014, el: .82 }),
    labels: [{ p: () => pt(.99, 3.9), h: '<b>370 km</b><small>typical miss after five days,<br>earlier leading model</small>', at: 5, to: 14, cls: 'dark' }, { p: () => pt(.7, 2.75), h: '<b>230 km</b><small>AI model</small>', at: 7.4, to: 14 }] };
} });

/* ================= 9. Earth ================= */
F.scenes.push({ id: 'power', bg: C.ink, anchor: (() => { const a = 24 * PI / 180, o = -80 * PI / 180; return v(Math.cos(a) * Math.sin(o + 1.55) * 4, Math.sin(a) * 4, Math.cos(a) * Math.cos(o + 1.55) * 4); })(), a: .17, make() {
  const RD = 4, S = F.stage(C.ink, 9, [-6, 5, 7], false), R = rng(3), G = new T.Group(); S.add(G); const ll = (la, lo, r = RD) => { const a = la * PI / 180, o = lo * PI / 180; return v(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r); };
  const sea = F.ball(RD * .985, '#1b5fb0', 0, 0, 0); sea.castShadow = false; G.add(sea);
  const bits = Uint8Array.from(atob(LAND.bits), c => c.charCodeAt(0)), N = LAND.n, GA = PI * (3 - Math.sqrt(5)), L = []; for (let i = 0; i < N; i++) if (bits[i >> 3] >> (i & 7) & 1) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), lon = i * GA; L.push(v(Math.sin(lon) * r, y, Math.cos(lon) * r)); }
  const land = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 6), F.toon('#ffffff'), L.length), o = new T.Object3D(), up = v(0, 1, 0), col = new T.Color(); L.forEach((p, i) => { o.position.copy(p).multiplyScalar(RD); o.quaternion.setFromUnitVectors(up, p); o.scale.set(.049, .07, .049); o.updateMatrix(); land.setMatrixAt(i, o.matrix); const ice = Math.abs(p.y) > .92 || p.y < -.86; land.setColorAt(i, col.set(ice ? '#eef4f2' : R() < .5 ? '#e9d3a0' : '#dcc288')); }); land.receiveShadow = true; G.add(land);
  G.add(new T.Mesh(new T.SphereGeometry(.17, 32, 20), F.flat(C.ocean)).translateX(ll(24, -80).x).translateY(ll(24, -80).y).translateZ(ll(24, -80).z));
  const hubs = [[39, -77.5, 1], [32.8, -97, .7], [45.6, -121, .55], [41.9, -88, .5], [33.4, -112, .5], [37.4, -122, .45], [33.7, -84.4, .5], [45.5, -73.6, .3], [53.3, -6.3, .45], [51.5, -.1, .5], [50.1, 8.7, .55], [52.4, 4.9, .45], [48.9, 2.3, .4], [59.3, 18, .3], [40.4, -3.7, .3], [25.2, 55.3, .4], [24.7, 46.7, .35], [19, 72.9, .45], [1.35, 103.8, .45], [39.9, 116.4, .75], [31.2, 121.5, .6], [22.5, 114, .5], [35.7, 139.7, .55], [37.5, 127, .4], [-33.9, 151.2, .4], [-23.5, -46.6, .4], [-26.2, 28, .25]], bars = [], inks = [];
  hubs.forEach(([la, lo, w]) => { const h = .28 + w * .72, g = new T.Group(), p = ll(la, lo); g.position.copy(p); g.quaternion.setFromUnitVectors(up, p.clone().normalize()); const b = F.box(.15, 1, .15, C.yellow, 0, h / 2, 0); g.add(b); const i = F.ink(F.boxEdges(.15, h, .15, 0, h * 1.5, 0), { color: C.white, width: 2.2, wob: .008, spread: .4 }); g.add(i); bars.push([b, h]); inks.push(i); G.add(g); });
  const stars = F.many(new T.SphereGeometry(1, 6, 5), F.flat('#8791ad'), 260, false); for (let i = 0; i < 260; i++) { const p = v(R() - .5, R() - .5, R() - .5).normalize().multiplyScalar(60 + R() * 30); stars.put(i, p.x, p.y, p.z, .05 + R() * .08); } S.add(stars);
  return { scene: S, tick(s) { G.rotation.y = 1.55 - Math.max(0, s - 3.2) * .2 + (s < 3.2 ? 0 : .2 * (1 - Math.exp(-(s - 3.2)))); bars.forEach(([b, h], i) => { const k = pop(2.6 + (i % 9) * .12, 3.8 + (i % 9) * .12, s); b.scale.y = Math.max(.001, h * k); b.position.y = h * k / 2; }); inks.forEach((m, i) => m.draw(ss(6.4 + i * .08, 8.2 + i * .08, s))); },
    shot: s => ({ t: v(0, 0, 0), d: 20.5, az: .18, el: .3 }), labels: [] };
} });

/* ================= 10. futures ================= */
F.scenes.push({ id: 'agi', bg: C.paper, dur: 24, anchor: v(0, 0, 0), a: .42, make() {
  const S = F.stage(C.paper, 26, [-3, 10, 7]), Y = 1.85, yr = y => (y - 2027) * Y, labels = [];
  S.userData.sun.color.set('#ffffff'); S.userData.sun.castShadow = false;
  /* time axis: solid up to now */
  const past = F.box(5.2, .16, .16, C.ink, -2.6, 0, 0); S.add(past); const pastTicks = [1, 2].map(i => F.box(.09, .5, .16, C.ink, -i * Y, 0, 0)); S.add(...pastTicks);
  S.add(new T.Mesh(new T.SphereGeometry(.42, 48, 32), F.flat(C.ink))); labels.push({ p: () => v(0, -.65, 0), h: '<b>Now</b><small>end of 2026</small>', at: 3, to: 24, cls: 'dark mid down' });
  const ends = [['Progress stalls', C.plum, 1.0, x => .55 + 0 * x, 'Useful tools that still need a person'], ['Progress slows', C.ocean, 2.7, x => 1, 'Capable assistants'], ['Progress continues', C.green, 5.1, x => 1, 'Month-long projects, done alone'], ['Progress accelerates', C.coral, 8.6, x => 1, 'Matches a person at any desk job']], br = [];
  ends.forEach(([n, c, h, , d], i) => { const p = []; for (let j = 0; j <= 70; j++) { const k = j / 70, x = k * 5 * Y + .4 * (1 - k), y = i === 0 ? h * (1 - Math.exp(-k * 4)) : i === 1 ? h * Math.pow(k, .72) : i === 2 ? h * Math.pow(k, 1.12) : h * Math.pow(k, 1.9); p.push(v(x, y, 0)); } const m = F.ink(F.poly(p), { color: c, width: 7, wob: .025, spread: .05 }); m.position.z = i * .05; br.push(m); S.add(m);
    labels.push({ p: () => v(5 * Y + .3, h, 0), h: `<b>${n}</b><small>${d}</small>`, at: 4.6 + i * 1.1, to: 13.2, cls: 'side br dark', col: c }); });
  const ax = F.ink([...Array(60)].flatMap((_, i) => [.5 + i * .75, 0, 0, .5 + i * .75 + .42, 0, 0]), { color: C.ink, width: 3, wob: .012, spread: .05 }); S.add(ax);
  const ticks = []; for (const y of [2032, 2035, 2040, 2045, 2050]) { const t = F.ink([yr(y), -.3, 0, yr(y), .3, 0], { color: C.ink, width: 3 }); ticks.push([t, y]); S.add(t); labels.push({ p: () => v(yr(y), -.5, 0), h: y === 2032 ? 'End of 2031' : `${y}`, at: y === 2032 ? 5.6 : 13.6, to: 24, cls: 'down dark mid', wide: y === 2035 }); }
  /* published estimates, as solid pins: people really did say these */
  const PK = i => F.tall ? [1.2, 2.2, 2.2][i] : 1; /* narrow screens spread the pins out so labels clear each other */
  const pins = [[2030.7, C.coral, -3.2, 'Metaculus forecasters', 'middle guess late 2030,<br>half say 2028 to 2036', [2028.2, 2036.6]], [2042, C.blue, -6.6, '1,580 researchers', 'asked in 2024: even odds by 2042'], [2047, C.plum, -9.6, '2,778 researchers', 'asked in 2023: even odds by 2047']], pg = [];
  pins.forEach(([y, c, h, n, d, rg], i) => { const g = new T.Group(); g.position.set(yr(y), 0, .1); const st = F.box(.12, -h, .12, c, 0, h / 2, 0), hd = F.ball(.42, c, 0, h, 0); g.add(st, hd); if (rg) { const w = yr(rg[1]) - yr(rg[0]), b = F.box(w, .3, .2, c, (yr(rg[0]) + yr(rg[1])) / 2 - yr(y), h, 0); g.add(b); g.userData.bar = b; } S.add(g); pg.push([g, h, st, hd]); labels.push({ p: () => rg ? (F.tall ? v(yr(rg[0]) - .8, h * PK(i) - 3.4, 0) : v(yr(rg[1]) + .35, h, 0)) : v(yr(y) - .7, h * PK(i), 0), h: `<b>${n}</b><small>${d}</small>`, at: 14.6 + i * .9, to: 24, cls: i ? 'left dark' : 'side dark', col: c }); });
  return { scene: S, tick(s) { br.forEach((m, i) => { m.draw(ss(3.4 + i * 1.1, 6 + i * 1.1, s)); }); ax.draw(ss(3, 5.5, s) * .22 + ss(12, 15, s) * .78); ticks.forEach(([t, y], i) => t.draw(ss(i ? 13 + i * .2 : 5, i ? 14 + i * .2 : 5.6, s))); past.scale.x = Math.max(.001, 1 - ss(12, 14, s)); past.position.x = -2.6 * past.scale.x; pastTicks.forEach(p => p.visible = s < 12.6); pg.forEach(([g, h, st, hd], i) => { const q = PK(i); st.scale.y = q; st.position.y = h * q / 2; hd.position.y = h * q; if (g.userData.bar) g.userData.bar.position.y = h * q; const k = out(14 + i * .9, 15.2 + i * .9, s); g.visible = k > 0; g.scale.set(Math.max(.001, k), Math.max(.001, k), 1); }); },
    shot: s => { const k = ss(12, 15.4, s); const q = F.tall; return { t: v(lerp(q ? 8.5 : 5.4, q ? 17.6 : 18.4, k), lerp(q ? 3 : 3.7, q ? -6.5 : -.6, k), 0), d: lerp(q ? 35 : 30, q ? 72 : 66, k), az: lerp(-.16, 0, ss(2, 12, s)), el: lerp(.06, 0, k) }; }, labels };
} });
})();
