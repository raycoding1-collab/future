/* Scenes 1-5: molecule, chip, proof, lab, kitchen */
(() => {
const T = THREE, { C, v, ss, out, pop, lerp, clamp, rng } = F, PI = Math.PI, TAU = PI * 2;

/* ================= 1. molecule ================= */
F.scenes.push({ id: 'medicine', bg: C.coral, make() {
  const S = F.stage(C.coral, 9, [4, 7, 8]), R = rng(4), root = new T.Group(); S.add(root);
  /* protein ribbon: seven helices in a barrel, one gap facing us */
  const P = [], U = [], Wd = [], ctr = []; const nH = 7, slots = 8.4;
  for (let h = 0; h < nH; h++) {
    const th = PI / 2 + (h + 1.2) / slots * TAU, cx = Math.cos(th) * 2.05, cz = Math.sin(th) * 2.05, up = h % 2 ? -1 : 1, tilt = (R() - .5) * .5, len = 3.6 + R() * .7, turns = 6;
    const ax = v(Math.sin(tilt) * .5, up, Math.cos(th * 3) * .16).normalize(), e1 = v(1, 0, 0).cross(ax).normalize(), e2 = ax.clone().cross(e1), N = turns * 16;
    for (let i = 0; i <= N; i++) { const k = i / N, a = k * turns * TAU;
      P.push(v(cx, 0, cz).addScaledVector(ax, (k - .5) * len).addScaledVector(e1, Math.cos(a) * .47).addScaledVector(e2, Math.sin(a) * .47)); U.push(ax.clone().multiplyScalar(up)); Wd.push(.27 * Math.min(1, .35 + 6 * Math.min(k, 1 - k))); ctr.push(v(cx, 0, cz).addScaledVector(ax, (k - .5) * len)); }
    if (h < nH - 1) { const th2 = PI / 2 + (h + 2.2) / slots * TAU, last = P[P.length - 1].clone(), nx = v(Math.cos(th2) * 2.05, last.y, Math.sin(th2) * 2.05);
      for (let i = 1; i < 14; i++) { const k = i / 14; P.push(last.clone().lerp(nx, k).add(v(Math.cos(th + .35) * .7 * Math.sin(k * PI), up * .85 * Math.sin(k * PI), Math.sin(th + .35) * .7 * Math.sin(k * PI)))); U.push(v(0, 1, 0)); Wd.push(.1); ctr.push(null); } }
  }
  const M = 10, pos = [], col = [], idx = [], cream = new T.Color(C.white), dark = new T.Color('#8f1f1d'), loop = new T.Color('#f0b8a0');
  for (let i = 0; i < P.length; i++) {
    const t = P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(), up = U[i].clone().addScaledVector(t, -U[i].dot(t)).normalize(), s = t.clone().cross(up), th = Wd[i] > .12 ? .075 : .1;
    for (let j = 0; j < M; j++) { const a = j / M * TAU, p = P[i].clone().addScaledVector(up, Math.cos(a) * Wd[i]).addScaledVector(s, Math.sin(a) * th); pos.push(p.x, p.y, p.z);
      const inside = ctr[i] && p.distanceTo(ctr[i]) < P[i].distanceTo(ctr[i]) - .02, c = !ctr[i] ? loop : inside ? dark : cream; col.push(c.r, c.g, c.b); }
    if (i) for (let j = 0; j < M; j++) { const a = (i - 1) * M + j, b = (i - 1) * M + (j + 1) % M, c = i * M + j, d = i * M + (j + 1) % M; idx.push(a, b, c, b, d, c); }
  }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  const prot = F.mesh(g, F.toon('#ffffff', { vertexColors: true, side: T.DoubleSide })); root.add(prot);
  /* the drug: two linked rings with side groups */
  const atoms = [], bonds = [], ring = (cx, cy, r0) => { const b = atoms.length; for (let i = 0; i < 6; i++) atoms.push([cx + Math.cos(i * PI / 3 + r0) * .42, cy + Math.sin(i * PI / 3 + r0) * .42, 0]); for (let i = 0; i < 6; i++) bonds.push([b + i, b + (i + 1) % 6]); return b; };
  const r1 = ring(-.62, 0, 0), r2 = ring(.72, .1, PI / 6); atoms.push([.1, -.12, .1]); bonds.push([r1, 12], [12, r2 + 2]);
  atoms.push([-1.42, -.1, .1]); bonds.push([r1 + 3, 13]); atoms.push([1.05, .95, 0], [1.5, .9, .3]); bonds.push([r2 + 1, 14], [14, 15]); atoms.push([-.9, .78, -.1]); bonds.push([r1 + 2, 16]);
  const drug = new T.Group(), hue = { 12: C.navy, 13: C.navy, 15: C.white, 16: C.white };
  atoms.forEach((p, i) => drug.add(F.ball(hue[i] ? .19 : .16, hue[i] || C.yellow, ...p)));
  bonds.forEach(([a, b]) => { const A = v(...atoms[a]), B = v(...atoms[b]), m = F.cyl(.065, .065, A.distanceTo(B), C.yellow, 0, 0, 0, 10); m.position.copy(A).lerp(B, .5); m.quaternion.setFromUnitVectors(v(0, 1, 0), B.clone().sub(A).normalize()); drug.add(m); });
  root.add(drug);
  /* water, tone on tone */
  const water = F.many(new T.SphereGeometry(1, 18, 12), F.toon('#b02f1f'), 90, false), wp = [];
  for (let i = 0; i < 90; i++) { wp.push([(R() - .5) * 26, (R() - .5) * 17, -5 - R() * 9, .12 + R() * .34, R() * 9]); } S.add(water);
  /* forecast: candidate molecules as skeletal formulas */
  const cand = [], hex = (cx, cy, r, out) => { const p = []; for (let i = 0; i < 6; i++) p.push(v(cx + Math.cos(i * PI / 3 + PI / 6) * r, cy + Math.sin(i * PI / 3 + PI / 6) * r, 0)); out.push(...F.poly(p, true)); for (const i of [0, 2, 4]) { const a = p[i].clone().sub(v(cx, cy, 0)).multiplyScalar(.76), b = p[i + 1].clone().sub(v(cx, cy, 0)).multiplyScalar(.76); out.push(a.x + cx, a.y + cy, 0, b.x + cx, b.y + cy, 0); } return p; };
  const nC = 13;
  for (let i = 0; i < nC; i++) {
    const s = [], r = .33, p = hex(0, 0, r, s), k = 1 + Math.floor(R() * 2.4); let q = p[0];
    if (k > 1) { hex(r * 1.732, 0, r, s); q = v(r * 1.732 + r * .866, r / 2, 0); }
    let e = q; for (let j = 0; j < 2 + R() * 2; j++) { const n = e.clone().add(v(.27, (j % 2 ? -1 : 1) * .16, 0)); s.push(e.x, e.y, 0, n.x, n.y, 0); if (j === 1) s.push(n.x, n.y, 0, n.x, n.y + .3, 0, n.x + .06, n.y, 0, n.x + .06, n.y + .3, 0); e = n; }
    s.push(p[3].x, p[3].y, 0, p[3].x - .28, p[3].y - .16, 0);
    const a = i / nC * TAU + .24, m = F.ink(s, { color: C.white, width: 2.6, wob: .012, spread: .3 }); m.position.set(Math.cos(a) * 4.75, Math.sin(a) * 3.7, .4); m.rotation.z = (R() - .5) * .8; m.scale.setScalar(.98); cand.push(m); S.add(m);
  }
  return { scene: S,
    tick(s) {
      root.rotation.y = Math.sin(s * .28) * .34; const k = ss(2.6, 6.4, s), far = v(2.5, 1.9, 4);
      drug.position.set(lerp(far.x, 0, k), lerp(far.y, .05, k) + Math.sin(k * PI) * .5, lerp(far.z, .75, k)); drug.rotation.set((1 - k) * 2.2 + .15, (1 - k) * -3.4 + .2, .5 + (1 - k) * 1.4); drug.scale.setScalar(.86);
      const grip = Math.sin(clamp((s - 6.1) / .7) * PI) * .05; prot.scale.set(1 - grip, 1 + grip * .5, 1 - grip);
      for (let i = 0; i < 90; i++) { const w = wp[i]; water.put(i, w[0] + Math.sin(s * .5 + w[4]) * .25, w[1] + Math.cos(s * .4 + w[4]) * .25, w[2], w[3]); }
      cand.forEach((m, i) => { m.draw(ss(7 + i * .2, 8.1 + i * .2, s)); m.position.z = .4 + Math.sin(s * .8 + i) * .12; });
    },
    shot: s => ({ t: v(0, 0, 0), d: 16.2 - s * .09, az: .1 + s * .012, el: .1 }), labels: [
      { p: () => drug.getWorldPosition(v()).add(v(1.5, -.6, 0)), h: 'The drug', at: 3.4, to: 6.6 }, { p: () => v(-2.4, -2.75, 1), h: 'Its target protein', at: 3.8, to: 7.4 } ] };
} });

/* ================= 2. chip ================= */
F.scenes.push({ id: 'work', bg: C.green, anchor: v(-3.45, .62, 3.3), a: .42, make() {
  const S = F.stage(C.green, 17, [5, 9, 4]), R = rng(11);
  S.add(F.mesh(new T.PlaneGeometry(200, 200).rotateX(-PI / 2), '#0e6650', 0, -.3, 0));
  S.add(F.box(12, .5, 10.4, '#08402f', 0, -.06, 0), F.box(10.8, .3, 9.2, '#d9b27a', 0, .1, 0));
  /* die floorplan */
  const rects = [], split = (x, z, w, d, n) => { if (!n || (w < 1 && d < 1)) return rects.push([x, z, w, d]); const k = .35 + R() * .3; if (w > d) { split(x, z, w * k, d, n - 1); split(x + w * k, z, w * (1 - k), d, n - 1); } else { split(x, z, w, d * k, n - 1); split(x, z + d * k, w, d * (1 - k), n - 1); } };
  split(-5.2, -4.4, 10.4, 8.8, 7);
  const blocks = F.many(new T.BoxGeometry(1, 1, 1), F.toon('#ffffff'), rects.length), pal = ['#138064', '#138064', '#0f6d55', '#1c9474', '#0a4a39', '#c97b3f', '#e9d9b0'];
  rects.forEach(([x, z, w, d], i) => { const h = .08 + R() * .2; blocks.put(i, x + w / 2, .25 + h / 2, z + d / 2, w - .1, h, d - .1); blocks.tint(i, pal[Math.floor(R() * pal.length)]); }); S.add(blocks);
  /* traces with 45-degree bends */
  const tr = [], pts = []; for (let i = 0; i < 64; i++) { const side = i % 4, k = (Math.floor(i / 4) + .5) / 16 * 2 - 1, half = side % 2 ? 5.2 : 6, o = k * (side % 2 ? 5.6 : 4.8), f = 1.35 + .5 * Math.abs(k), L1 = 1 + 2 * (1 - Math.abs(k)), L2 = 2 + R(), p = [[half, o], [half + L1, o], [half + L1 + L2 * .7, o + Math.sign(k) * L2 * .7 * f * .6], [40, o + Math.sign(k) * L2 * .7 * f * .6]];
    const m = p.map(([u, w]) => side === 0 ? [u, w] : side === 1 ? [w, u] : side === 2 ? [-u, w] : [w, -u]); pts.push(m); for (let j = 0; j < 3; j++) tr.push([m[j], m[j + 1]]); }
  const traces = F.many(new T.BoxGeometry(1, 1, 1), C.copper, tr.length, false); tr.forEach(([a, b], i) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz); traces.put(i, (a[0] + b[0]) / 2, -.27, (a[1] + b[1]) / 2, L + .1, .06, .11, -Math.atan2(dz, dx)); }); traces.receiveShadow = true; S.add(traces);
  const pulses = F.many(new T.BoxGeometry(.5, .08, .17), F.flat('#fff3c9'), 128, false); S.add(pulses);
  S.add(new T.Mesh(new T.SphereGeometry(.42, 40, 28), F.flat(C.coral)).translateX(-3.45).translateY(.62).translateZ(3.3));
  /* towers: height is linear in hours, 27 h = 3.5 units */
  const U = 3.5 / 27, data = [['o3', '', 1.5], ['GPT-5', '', 2.3], ['Opus 4.5', '', 4.8], ['early 2026', '', 12], ['late 2026', '', 27]], tw = [], labels = [];
  data.forEach(([n, d, h], i) => { const x = -3.9 + i * 1.75, g = new T.Group(); g.position.set(x, .4, .2); g.add(F.box(1, 1, 1, C.white, 0, .5, 0)); const cap = F.box(1.12, .1, 1.12, C.yellow, 0, 0, 0); g.add(cap); S.add(g); tw.push([g, cap, h * U]);
    labels.push({ p: () => i === 4 ? v(x - .55, .1 + h * U * tw[i][3], .2) : v(x, .4 + h * U * tw[i][3] + .62, .2), h: `<b>${h} h</b><small>${n}</small>`, at: 3.3 + i * .5, to: i === 4 ? 14 : 8, cls: i === 4 ? 'left' : 'up' }); });
  const X = 4.9, H = 167 * U, seg = F.boxEdges(1.1, H, 1.1, X, .4 + H / 2, .2); for (let w = 1; w < 4; w++) { const y = .4 + H * w / 4, q = .55; seg.push(...F.poly([v(X - q, y, .2 + q), v(X + q, y, .2 + q), v(X + q, y, .2 - q), v(X - q, y, .2 - q)], true)); }
  const ord = []; for (let i = 0; i < seg.length / 6; i++) ord.push(clamp((Math.min(seg[i * 6 + 1], seg[i * 6 + 4])) / (H + .5))); /* bottom to top */
  for (let i = 0; i < seg.length / 6; i++) if (seg[i * 6 + 1] > seg[i * 6 + 4]) for (let j = 0; j < 3; j++) [seg[i * 6 + j], seg[i * 6 + 3 + j]] = [seg[i * 6 + 3 + j], seg[i * 6 + j]];
  const tall = F.ink(seg, { width: 3, wob: .025, spread: .5, order: ord }); S.add(tall);
  labels.push({ p: () => v(X, .4 + H + .8, .2), h: '<b>≈ 167 h</b><small>a month of work<br>by 2031</small>', at: 9.6, to: 14, cls: 'up ink' });
  return { scene: S, tick(s) {
      tw.forEach((t, i) => { const k = t[3] = pop(3.1 + i * .5, 4.6 + i * .5, s); t[0].children[0].scale.y = Math.max(.01, t[2] * k); t[0].children[0].position.y = t[2] * k / 2; t[1].position.y = t[2] * k + .05; });
      for (let i = 0; i < 128; i++) { const m = pts[i % 64], k = ((s * .16 + i * .377) % 1), q = (i < 64 ? k : 1 - k) * 2.2, j = Math.min(2, Math.floor(q)), f = j < 2 ? q - j : (q - 2) * 1.1, a = m[j], b = m[j + 1]; pulses.put(i, lerp(a[0], b[0], f), -.2, lerp(a[1], b[1], f), 1, 1, 1, -Math.atan2(b[1] - a[1], b[0] - a[0])); }
      tall.draw(ss(6.4, 9.6, s)); },
    shot: s => { const k = ss(6.2, 9.8, s); return { t: v(lerp(.2, 1.6, k), lerp(1.4, 12.2, k), 0), d: lerp(24, 54, k), az: lerp(-.42, -.22, ss(0, 14, s)), el: lerp(.5, .16, k) }; }, labels };
} });

/* ================= 3. proof: a true unit-distance graph ================= */
F.scenes.push({ id: 'proof', bg: C.blue, anchor: v(0, .1, 0), a: .3, make() {
  const S = F.stage(C.blue, 14, [4, 9, 3]), Q = 2.15, al = Math.acos(5 / 6), e = a => [Math.cos(a), Math.sin(a)], B = [e(0), e(PI / 3), e(al), e(al + PI / 3)];
  S.add(F.mesh(new T.PlaneGeometry(300, 300).rotateX(-PI / 2), F.toon('#2838d2'), 0, -.12, 0));
  /* every point is an integer combination of four unit vectors (triangular lattice + a rotated copy) */
  const near = [], seen = new Set(); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -2; c <= 2; c++) for (let d = -2; d <= 2; d++) { if (Math.abs(a) + Math.abs(b) + Math.abs(c) + Math.abs(d) > 4) continue; const x = a * B[0][0] + b * B[1][0] + c * B[2][0] + d * B[3][0], y = a * B[0][1] + b * B[1][1] + c * B[2][1] + d * B[3][1], k = Math.round(x * 1e4) + ',' + Math.round(y * 1e4); if (seen.has(k)) continue; seen.add(k); const r = Math.hypot(x, y); if (r < 2.6) near.push([x, y, r]); }
  near.sort((p, q) => p[2] - q[2]); const core = near.filter(p => p[2] < 1.42), E = [], O = [], ON = [];
  for (let i = 0; i < near.length; i++) for (let j = i + 1; j < near.length; j++) if (Math.abs(Math.hypot(near[i][0] - near[j][0], near[i][1] - near[j][1]) - 1) < 1e-9) { if (j < core.length) E.push([i, j]); else if (near[j][2] >= 1.42 && O.length / 6 < 1500) { O.push(near[i][0] * Q, .06, near[i][1] * Q, near[j][0] * Q, .06, near[j][1] * Q); ON.push((near[j][2] - 1.42) / 1.35); } }
  this.stats = [core.length, E.length];
  const rods = F.many(new T.BoxGeometry(1, 1, 1), F.toon('#7f8cff'), E.length), dots = F.many(new T.CylinderGeometry(1, 1, .16, 24), C.white, core.length); S.add(rods, dots);
  S.add(new T.Mesh(new T.SphereGeometry(.3, 40, 28), F.flat(C.green)).translateY(.1));
  const inkE = F.ink(O, { width: 1.7, wob: .02, order: ON, spread: .25 }); S.add(inkE);
  const outer = near.slice(core.length), oDots = []; outer.forEach(([x, y]) => { const p = []; for (let i = 0; i < 8; i++) p.push(v(x * Q + Math.cos(i * PI / 4) * .1, .08, y * Q + Math.sin(i * PI / 4) * .1)); oDots.push(...F.poly(p, true)); });
  const inkD = F.ink(oDots, { width: 1.8, wob: .008 }); S.add(inkD);
  /* a measuring rod hops around the graph: always exactly one unit */
  const rod = F.box(Q, .16, .16, C.yellow, 0, .3, 0), ea = F.cyl(.2, .2, .22, C.yellow, 0, .3, 0), eb = F.cyl(.2, .2, .22, C.yellow, 0, .3, 0); S.add(rod, ea, eb);
  const adj = core.map(() => []); E.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); }); const walk = [0], R = rng(8); let prev = -1; for (let i = 0; i < 24; i++) { const c = walk[walk.length - 1], o = adj[c].filter(n => n !== prev && core[n][2] < 1.6); prev = c; walk.push(o[Math.floor(R() * o.length)]); }
  return { scene: S, tick(s) {
      core.forEach(([x, y, r], i) => { const k = pop(1.4 + r * 1.3, 2.3 + r * 1.3, s); dots.put(i, x * Q, .02, y * Q, i ? .15 * k : 0, k, .15 * k); });
      E.forEach(([a, b], i) => { const A = core[a], D = core[b], k = out(2 + A[2] * 1.5 + (i % 7) * .06, 3 + A[2] * 1.5 + (i % 7) * .06, s), dx = (D[0] - A[0]) * Q, dy = (D[1] - A[1]) * Q; rods.put(i, A[0] * Q + dx * k / 2, 0, A[1] * Q + dy * k / 2, Q * k, .04, .04, -Math.atan2(dy, dx)); });
      const q = clamp((s - 4.6) / .62, 0, 22.99), n = Math.floor(q), f = ss(.05, .75, q - n), A = core[walk[n]], D = core[walk[n + 1]], G = core[walk[n + 2]], a0 = Math.atan2(A[1] - D[1], A[0] - D[0]); let da = Math.atan2(G[1] - D[1], G[0] - D[0]) - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
      const an = a0 + da * f, ux = Math.cos(an) * Q, uz = Math.sin(an) * Q, y = .3 + Math.sin(f * PI) * .22, on = s > 4.6; rod.visible = ea.visible = eb.visible = on; rod.position.set(D[0] * Q + ux / 2, y, D[1] * Q + uz / 2); rod.rotation.y = -an; ea.position.set(D[0] * Q, y, D[1] * Q); eb.position.set(D[0] * Q + ux, y, D[1] * Q + uz);
      this.rod = rod; inkE.draw(ss(6.6, 11, s)); inkD.draw(ss(6.8, 11.2, s)); },
    shot: s => ({ t: v(0, 0, .2), d: lerp(15.5, 23.5, ss(5.8, 10.5, s)), az: .25 + s * .022, el: lerp(1.02, .86, ss(3, 12, s)) }),
    labels: [{ p: () => v(1.6, 0, 6.3), h: 'Every edge is exactly one unit long', at: 4.4, to: 14, cls: 'down' }] };
} });

/* ================= 4. laboratory ================= */
F.scenes.push({ id: 'lab', bg: C.yellow, anchor: v(-2.5, .62, 1.5), a: .36, make() {
  const S = F.stage(C.yellow, 12, [-5, 9, 6]), R = rng(5), L1 = 1.95, L2 = 1.75, SH = 1.0;
  S.add(F.mesh(new T.PlaneGeometry(300, 300).rotateX(-PI / 2), '#eeaa12', 0, -2.4, 0));
  S.add(F.box(9, .28, 5, C.white, 0, -.14, 0), F.box(8.4, .16, 4.5, C.navy, 0, -.34, 0)); for (const [x, z] of [[-4, -2], [4, -2], [-4, 2], [4, 2]]) S.add(F.box(.2, 2.1, .2, C.navy, x, -1.35, z));
  /* flask that carries the previous world */
  S.add(new T.Mesh(new T.SphereGeometry(.36, 40, 28), F.flat(C.blue)).translateX(-2.5).translateY(.62).translateZ(1.5), F.cyl(.46, .5, .26, C.navy, -2.5, .13, 1.5), F.cyl(.1, .1, .5, C.white, -2.5, 1.12, 1.5));
  /* plates: later rounds find better recipes, so they run hotter */
  const plates = [[-1.15, 1.55], [.55, 1.75], [2.25, 1.55], [2.9, .05], [2.5, -1.5]], wells = F.many(new T.CylinderGeometry(1, 1, .1, 14), F.toon('#ffffff'), plates.length * 24, false), wcol = [], opt = [3.7, 2.2];
  plates.forEach(([x, z], p) => { S.add(F.box(1.42, .16, 1, '#dfe3ee', x, .08, z)); for (let i = 0; i < 24; i++) { const c = i % 6, r = Math.floor(i / 6), sp = 2.6 - p * .42, d = Math.hypot(c - lerp([1, 4.6, 2, 4, 3.7][p], opt[0], .3), r - 1.6) / sp, q = clamp(1 - d * .55 + (R() - .5) * .3) * (.35 + p * .16); wcol.push(new T.Color('#b9c4ea').lerp(new T.Color(C.coral), clamp(q * 1.25))); wells.put(p * 24 + i, x - .56 + c * .224, .17, z - .34 + r * .224, .085, 1, .085); } }); S.add(wells);
  const pale = new T.Color('#ffffff');
  /* incubator rack */
  S.add(F.box(1.7, 2.5, 1.5, C.teal, -3.2, 1.25, -1.5)); for (let i = 0; i < 5; i++) { S.add(F.box(1.36, .34, .1, '#0c4a4d', -3.2, .42 + i * .43, -.74), F.box(1.1, .1, .16, C.white, -3.2, .38 + i * .43, -.7)); }
  /* arm */
  const yaw = new T.Group(), sh = new T.Group(), el = new T.Group(), wr = new T.Group(), white = C.white;
  S.add(F.cyl(.62, .74, .3, C.navy, 0, .15, -.35), F.cyl(.46, .52, .5, white, 0, .5, -.35)); yaw.position.set(0, SH, -.35); S.add(yaw); yaw.add(sh); sh.add(el); el.position.y = L1; el.add(wr); wr.position.y = L2;
  const joint = (r, w) => { const m = F.cyl(r, r, w, C.navy, 0, 0, 0); m.rotation.z = PI / 2; return m; };
  sh.add(joint(.36, .92), F.cyl(.22, .29, L1, white, 0, L1 / 2, 0)); el.add(joint(.28, .72), F.cyl(.16, .22, L2, white, 0, L2 / 2, 0)); wr.add(joint(.2, .5), F.box(.95, .22, .36, C.navy, 0, .3, 0)); for (let i = 0; i < 6; i++) wr.add(F.cyl(.03, .045, .4, C.coral, -.4 + i * .16, .58, 0, 8));
  const stops = []; for (let p = 0; p < 5; p++) stops.push(plates[p], [-1.7 + p * .02, 1.0 - .7]);
  const pose = s => { const q = Math.max(0, s - 1.2) / .92, n = Math.floor(q) % stops.length, f = q % 1, A = stops[n], B = stops[(n + 1) % stops.length], k = ss(.42, 1, f), dip = f < .42 ? Math.sin(f / .42 * PI) : 0, x = lerp(A[0], B[0], k), z = lerp(A[1], B[1], k), y = 1.95 - dip * .82 + Math.sin(k * PI) * .45, dx = x, dz = z + .35, r = Math.hypot(dx, dz), h = y - SH, d = Math.min(Math.hypot(r, h), L1 + L2 - .02), a1 = Math.atan2(r, h) - Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), b = PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1)); yaw.rotation.y = Math.atan2(dx, dz); sh.rotation.x = a1; el.rotation.x = b; wr.rotation.x = PI - a1 - b; };
  /* forecast: the same station, over and over */
  const inks = [], st = []; const add = (w, h, d, x, y, z) => st.push(...F.boxEdges(w, h, d, x, y, z)), cyl = (r0, r1, h, x, y, z) => st.push(...F.edges(new T.CylinderGeometry(r0, r1, h, 8), x, y, z, 25));
  add(9, .28, 5, 0, -.14, 0); for (const [x, z] of [[-4, 2], [4, 2]]) add(.2, 2.1, .2, x, -1.35, z); add(1.7, 2.5, 1.5, -3.2, 1.25, -1.5); plates.forEach(([x, z]) => add(1.42, .16, 1, x, .08, z)); cyl(.6, .7, .8, 0, .4, -.35);
  const arm = [v(0, 1, -.35), v(.6, 2.8, .1), v(1.7, 1.9, 1.3), v(1.7, 1.1, 1.3)]; for (const o of [-.17, .17]) st.push(...F.poly(arm.map(p => p.clone().add(v(o, 0, -o)))));
  const place = []; for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) if (r || c) place.push([c * 11.5 + (r % 2 ? 3 : 0), -r * 8.5]);
  place.sort((a, b) => Math.hypot(...a) - Math.hypot(...b)); place.forEach(([x, z], i) => { const m = F.ink(st, { color: C.navy, width: 2.1, wob: .025, spread: .3, fog: C.yellow }); m.position.set(x, 0, z); inks.push(m); S.add(m); });
  return { scene: S, tick(s) { pose(s); const done = (s - 1.2) / .92; for (let i = 0; i < wcol.length; i++) { const k = ss(0, .5, done - Math.floor(i / 24) * 2 - (i % 6) * .04); wells.tint(i, pale.clone().lerp(wcol[i], k)); } inks.forEach((m, i) => m.draw(ss(6.6 + i * .28, 8.6 + i * .28, s))); },
    shot: s => { const k = ss(6.2, 10.4, s); return { t: v(lerp(0, .6, k), lerp(.7, .6, k), lerp(0, -4, k)), d: lerp(16.5, 34, k), az: lerp(.5, .3, ss(0, 14, s)), el: lerp(.36, .42, k) }; },
    labels: [{ p: () => v(-.4, -.95, 2.6), h: 'Each round of tests picks the next', at: 3.6, to: 6.8, cls: 'down dark' }] };
} });

/* ================= 5. kitchen ================= */
F.person = (body, skin, hair) => { const g = new T.Group(); g.add(F.mesh(new T.CapsuleGeometry(.2, .36, 8, 20), body, 0, .78, 0)); g.add(F.ball(.145, skin, 0, 1.3, .02)); const h = F.mesh(new T.SphereGeometry(.16, 28, 20, 0, TAU, 0, PI * .55), hair, 0, 1.325, -.02); h.rotation.x = -.35; g.add(h); return g; };
F.scenes.push({ id: 'home', bg: C.pink, anchor: v(-1.05, 2.3, -.1), a: .19, make() {
  const S = F.stage(C.pink, 6, [5, 8, 7]), W = C.white, K = C.teal, limb = (r0, r1, l, c, a, b) => { const m = F.cyl(r0, r1, a.distanceTo(b), c, 0, 0, 0, 14); m.position.copy(a).lerp(b, .5); m.quaternion.setFromUnitVectors(v(0, 1, 0), b.clone().sub(a).normalize()); return m; };
  S.add(F.box(7, .2, 5.2, '#d98680', 0, -.1, 0), F.box(7, 3.1, .14, '#f4c3bd', 0, 1.55, -2.55), F.box(.14, 3.1, 5.2, '#efb5ae', -3.5, 1.55, 0));
  for (let i = 0; i < 6; i++) S.add(F.box(.96, .8, .72, K, -2.95 + i * 1, .42, -2.1), F.box(.3, .04, .05, C.copper, -2.95 + i, .7, -1.72)); S.add(F.box(6.1, .08, .82, W, -.45, .87, -2.08));
  S.add(F.box(1.02, 2.35, .85, W, 2.95, 1.17, -2.05), F.box(.05, .7, .06, C.copper, 2.56, 1.55, -1.6), F.box(1.0, .03, .02, '#cfc9bb', 2.95, 1.0, -1.62));
  S.add(F.box(1.5, 1, .06, C.plum, -1.7, 1.85, -2.47), F.box(1.62, .08, .12, W, -1.7, 2.37, -2.45), F.box(1.62, .08, .16, W, -1.7, 1.33, -2.43), F.box(.05, 1, .1, W, -1.7, 1.85, -2.44)); const moon = F.mesh(new T.CircleGeometry(.13, 28), F.flat('#ffe9b0'), -1.3, 2.1, -2.43); moon.castShadow = false; S.add(moon);
  S.add(F.box(1.7, .06, .3, C.copper, 1.1, 1.75, -2.33)); [[.5, .1, .26, C.coral], [.8, .08, .34, C.yellow], [1.08, .11, .2, W], [1.4, .08, .3, K], [1.65, .09, .22, C.navy]].forEach(([x, r, h, c]) => S.add(F.cyl(r, r, h, c, x, 1.78 + h / 2, -2.33)));
  S.add(F.cyl(.2, .2, .22, C.coral, .9, 1.02, -2.05), F.cyl(.21, .21, .03, C.navy, .9, 1.14, -2.05), F.box(.5, .02, .4, C.navy, .95, .915, -2.05)); S.add(limb(.025, .025, 0, C.copper, v(-1.7, .9, -2.3), v(-1.7, 1.2, -2.3)), limb(.025, .025, 0, C.copper, v(-1.7, 1.2, -2.3), v(-1.7, 1.2, -2.05)));
  /* pendant lamp carries the previous world */
  S.add(new T.Mesh(new T.SphereGeometry(.19, 40, 28), F.flat(C.yellow)).translateX(-1.05).translateY(2.3).translateZ(-.1), F.cyl(.012, .012, .9, C.navy, -1.05, 2.9, -.1, 8), F.cyl(.07, .1, .08, C.navy, -1.05, 2.49, -.1));
  /* table, chair, person */
  S.add(F.cyl(.78, .78, .06, W, -1.05, .74, -.1, 48), F.cyl(.06, .06, .7, C.copper, -1.05, .37, -.1), F.cyl(.36, .4, .05, C.copper, -1.05, .03, -.1), F.cyl(.2, .14, .05, C.coral, -1.2, .8, -.02), F.ball(.06, C.yellow, -1.24, .85, 0), F.ball(.06, '#c7dd6a', -1.14, .85, .03));
  S.add(F.box(.5, .06, .5, C.copper, -2.2, .46, .05), F.box(.06, .6, .5, C.copper, -2.45, .78, .05)); for (const [x, z] of [[-2.4, -.15], [-2, -.15], [-2.4, .25], [-2, .25]]) S.add(F.box(.05, .45, .05, C.copper, x, .22, z));
  const per = F.person(C.navy, '#a8623f', '#efeae0'); per.position.set(-2.17, .02, .05); per.rotation.y = PI / 2; S.add(per, limb(.1, .09, 0, '#39427d', v(-2.1, .56, -.06), v(-1.72, .56, -.06)), limb(.1, .09, 0, '#39427d', v(-2.1, .56, .16), v(-1.72, .56, .16)), limb(.085, .075, 0, '#39427d', v(-1.72, .56, -.06), v(-1.68, .06, -.06)), limb(.085, .075, 0, '#39427d', v(-1.72, .56, .16), v(-1.68, .06, .16)), limb(.06, .05, 0, C.navy, v(-2.08, .98, .26), v(-1.82, .82, .3)), limb(.05, .045, 0, '#a8623f', v(-1.82, .82, .3), v(-1.52, .83, .14)));
  /* the robot is drawn, not built */
  const o = { color: C.navy, width: 2.5, wob: .006, spread: .4 }, fill = '#f7d3ce', bot = new T.Group(), parts = [], part = (geo, par, x, y, z, thr) => { const d = F.drawn(geo, fill, o, thr); d.position.set(x, y, z); par.add(d); parts.push(d); return d; }, piv = (par, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); par.add(g); return g; }, lm = (r0, r1, l) => new T.CylinderGeometry(r0, r1, l, 7).translate(0, -l / 2, 0);
  S.add(bot); const body = piv(bot, 0, 0, 0); const torso = new T.CylinderGeometry(.24, .17, .52, 8); torso.scale(1, 1, .68); part(torso, body, 0, 1.18, 0); const hip = new T.CylinderGeometry(.16, .14, .16, 8); hip.scale(1, 1, .75); part(hip, body, 0, .84, 0); part(new T.CylinderGeometry(.05, .05, .1, 7), body, 0, 1.49, 0);
  const head = piv(body, 0, 1.64, 0), hg = new T.CylinderGeometry(.105, .125, .25, 10); part(hg, head, 0, 0, 0); part(new T.BoxGeometry(.17, .07, .04), head, 0, .03, .105);
  const legs = [-1, 1].map(s => { const h = piv(body, s * .1, .8, 0); part(lm(.085, .065, .4), h, 0, 0, 0); const k = piv(h, 0, -.4, 0); part(lm(.065, .045, .36), k, 0, 0, 0); part(new T.BoxGeometry(.1, .06, .24), k, 0, -.38, .05); return [h, k]; });
  const arms = [-1, 1].map(s => { const h = piv(body, s * .285, 1.37, 0); part(lm(.06, .05, .3), h, 0, 0, 0); const k = piv(h, 0, -.3, 0); part(lm(.05, .04, .28), k, 0, 0, 0); part(new T.BoxGeometry(.07, .1, .06), k, 0, -.33, 0); return [h, k]; });
  const cup = new T.Group(); cup.add(F.cyl(.055, .045, .12, W, 0, 0, 0), F.cyl(.046, .046, .01, '#7a3f22', 0, .057, 0)); S.add(cup);
  const path = new T.CatmullRomCurve3([v(2.5, 0, .9), v(1.6, 0, 1.1), v(.7, 0, .75), v(.02, 0, .15)]);
  return { scene: S, tick(s) {
      const k = clamp((s - 5.4) / 3.6), w = k * k * (3 - 2 * k), p = path.getPointAt(w), t = path.getTangentAt(Math.min(.999, w)); bot.position.copy(p); bot.rotation.y = Math.atan2(t.x, t.z);
      const go = Math.sin(clamp(k) * PI) ** .5, ph = w * 15.5, give = ss(9, 10.2, s), back = ss(10.8, 11.8, s), reach = give * (1 - back);
      legs.forEach(([h, kn], i) => { const a = ph + i * PI; h.rotation.x = -Math.sin(a) * .42 * go; kn.rotation.x = Math.max(0, Math.cos(a)) * .7 * go; }); body.position.y = Math.abs(Math.sin(ph)) * .025 * go - .02; body.rotation.x = reach * .24;
      arms[0][0].rotation.set(lerp(Math.sin(ph) * .4 * go, .1, give), 0, -.08); arms[0][1].rotation.x = -.35; arms[1][0].rotation.set(lerp(-.35, -1.05, reach), 0, .06); arms[1][1].rotation.x = lerp(-1.25, -.42, reach);
      head.rotation.set(reach * .3 + Math.sin(s * 1.3) * .03, Math.sin(s * .8) * .12, 0); bot.updateMatrixWorld(true); const hand = arms[1][1].localToWorld(v(0, -.36, .07)), rest = v(-.62, .83, .06), rel = ss(10.1, 10.5, s); cup.position.copy(hand).lerp(rest, rel); cup.visible = s > 5; if (s < 5) return parts.forEach((d, i) => d.draw(ss(3.4 + i * .06, 4.5 + i * .06, s))); parts.forEach(d => d.draw(1)); per.children[1].rotation.y = 0; },
    shot: s => ({ t: v(-.15, 1.18, -.3), d: 9.6 - s * .06, az: lerp(.62, .4, ss(0, 14, s)), el: .24 }),
    labels: [{ p: () => bot.position.clone().add(v(.1, -.12, .35)), h: 'Drawn, because it isn’t normal yet', at: 4.8, to: 13, cls: 'down dark' }] };
} });
})();
