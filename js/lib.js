/* Shared helpers: palette, clay-toon materials, and the hand-drawn "ink" line.
   Visual rule of the whole film: solid clay = exists today, ink line = forecast. */
(() => {
const T = THREE, F = window.F = {};

F.C = { coral:'#c93a27', green:'#0c5a46', blue:'#2432c4', yellow:'#f3b61f', pink:'#eba5a0',
        mint:'#8fd0bd', plum:'#472343', ocean:'#0d7a9c', ink:'#10131c', paper:'#f3f3ef',
        white:'#fbf8f0', copper:'#df8a4a', maroon:'#7c1a1e', teal:'#176b6f', navy:'#1b2350' };

F.clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
F.lerp = (a, b, k) => a + (b - a) * k;
F.ss = (a, b, x) => { const k = F.clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
F.out = (a, b, x) => 1 - (1 - F.clamp((x - a) / (b - a))) ** 3;
F.pop = (a, b, x) => { const k = F.clamp((x - a) / (b - a)); return k === 0 ? 0 : k === 1 ? 1 : 1 - Math.cos(k * 7.5) * Math.exp(-5 * k); };
F.rng = seed => () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
F.v = (x, y, z) => new T.Vector3(x, y, z);

/* ---------- solid things ---------- */
const grad = new T.DataTexture(new Uint8Array([70, 70, 175, 255, 255]), 5, 1, T.RedFormat);
grad.minFilter = grad.magFilter = T.NearestFilter; grad.needsUpdate = true;
const cache = {};
F.toon = (color, opt) => {
  if (opt) return new T.MeshToonMaterial({ color, gradientMap: grad, ...opt });
  return cache[color] ||= new T.MeshToonMaterial({ color, gradientMap: grad });
};
F.flat = color => new T.MeshBasicMaterial({ color });
F.mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new T.Mesh(geo, typeof mat === 'string' ? F.toon(mat) : mat);
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m;
};
F.box = (w, h, d, c, x, y, z) => F.mesh(new T.BoxGeometry(w, h, d), c, x, y, z);
F.cyl = (r0, r1, h, c, x, y, z, n = 32) => F.mesh(new T.CylinderGeometry(r0, r1, h, n), c, x, y, z);
F.ball = (r, c, x, y, z) => F.mesh(new T.SphereGeometry(r, 40, 28), c, x, y, z);

/* instanced helper: set(i, x,y,z, sx,sy,sz, ry) */
F.many = (geo, mat, n, shadow = true) => {
  const m = new T.InstancedMesh(geo, typeof mat === 'string' ? F.toon(mat) : mat, n), o = new T.Object3D(), c = new T.Color();
  m.castShadow = m.receiveShadow = shadow; m.frustumCulled = false;
  m.put = (i, x, y, z, sx = 1, sy = sx, sz = sx, ry = 0, rx = 0, rz = 0) => {
    o.position.set(x, y, z); o.scale.set(sx || 1e-5, sy || 1e-5, sz || 1e-5); o.rotation.set(rx, ry, rz); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    m.instanceMatrix.needsUpdate = true; };
  m.tint = (i, col) => { m.setColorAt(i, c.set(col)); m.instanceColor.needsUpdate = true; };
  return m;
};

F.stage = (bg, size, light = [5, 9, 6], fogged = true) => {
  const s = new T.Scene(); s.background = new T.Color(bg); s.userData.bg = bg;
  if (fogged) s.fog = new T.Fog(bg, 1, 100);
  const d = new T.DirectionalLight('#fff6e6', 1.95), l = F.v(...light).normalize();
  d.position.copy(l).multiplyScalar(size * 2); d.castShadow = true;
  d.shadow.mapSize.set(2048, 2048); d.shadow.bias = -.0008; d.shadow.normalBias = size * .0036; d.shadow.radius = 1.5;
  Object.assign(d.shadow.camera, { left: -size, right: size, top: size, bottom: -size, near: .1, far: size * 5 });
  s.add(d, d.target, new T.HemisphereLight('#ffffff', bg, 1.25)); s.userData.sun = d;
  return s;
};

/* ---------- ink: screen-space thick lines that draw themselves ---------- */
F.uni = { res: { value: new T.Vector2(1600, 900) }, beat: { value: 0 }, px: { value: 1 } };
const VS = `
attribute vec3 a,b; attribute vec2 k; uniform float u,width,wob,beat,px; uniform vec2 res; varying float along; varying float dep;
vec3 h(vec3 p){return fract(sin(vec3(dot(p,vec3(12.71,31.17,7.47)),dot(p,vec3(26.95,18.33,24.61)),dot(p,vec3(11.35,27.19,12.46)))+beat)*4375.5453)*2.-1.;}
void main(){
  float q=clamp((u-k.x)/max(k.y-k.x,1e-5),0.,1.);
  vec3 A=a+wob*h(a),B=b+wob*h(b); B=mix(A,B,q);
  vec4 va=modelViewMatrix*vec4(A,1.),vb=modelViewMatrix*vec4(B,1.);
  float n=-.02; 
  if(q<=0.||(va.z>n&&vb.z>n)){gl_Position=vec4(2.,2.,2.,1.);return;}
  if(va.z>n)va=mix(vb,va,(vb.z-n)/(vb.z-va.z)); if(vb.z>n)vb=mix(va,vb,(va.z-n)/(va.z-vb.z));
  vec4 ca=projectionMatrix*va,cb=projectionMatrix*vb;
  vec2 sa=ca.xy/ca.w*res*.5,sb=cb.xy/cb.w*res*.5,d=sb-sa; float L=length(d); d=L>1e-3?d/L:vec2(1.,0.);
  bool s=position.x<.5; vec4 c=s?ca:cb; float w=width*px;
  vec2 o=vec2(-d.y,d.x)*position.y*w*.5+d*(s?-1.:1.)*w*.4;
  c.xy+=o/(res*.5)*c.w; c.z-=.0006*c.w; along=s?0.:L/px; dep=-(s?va.z:vb.z); gl_Position=c;
}`;
const FS = `uniform vec3 color,fogc; uniform float o,dash; uniform vec2 fog; varying float along; varying float dep;
void main(){ if(dash>0.&&mod(along,dash)>dash*.58)discard;
  float f=fog.y>0.?smoothstep(fog.x,fog.y,dep):0.; gl_FragColor=vec4(mix(color,fogc,f),o); }`;
const quad = [0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0];
F.ink = (segs, { color = F.C.white, width = 2.4, wob = 0, dash = 0, spread = .12, order = null, fog = null } = {}) => {
  const n = segs.length / 6, A = new Float32Array(n * 3), B = new Float32Array(n * 3), K = new Float32Array(n * 2);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) { A[i * 3 + j] = segs[i * 6 + j]; B[i * 3 + j] = segs[i * 6 + 3 + j]; }
    const q = order ? order[i] : i / n, w = Math.max(1 / n, spread); K[i * 2] = q * (1 - w); K[i * 2 + 1] = q * (1 - w) + w;
  }
  const g = new T.InstancedBufferGeometry(); g.instanceCount = n;
  g.setAttribute('position', new T.Float32BufferAttribute(quad, 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('a', new T.InstancedBufferAttribute(A, 3)); g.setAttribute('b', new T.InstancedBufferAttribute(B, 3)); g.setAttribute('k', new T.InstancedBufferAttribute(K, 2));
  const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, transparent: true, side: T.DoubleSide, uniforms: {
    ...F.uni, u: { value: 0 }, width: { value: width }, wob: { value: wob }, color: { value: new T.Color(color) }, o: { value: 1 }, dash: { value: dash },
    fogc: { value: new T.Color(fog || '#000') }, fog: { value: new T.Vector2(0, 0) } } }));
  m.frustumCulled = false; m.isInk = true; m.useFog = !!fog; m.draw = u => { m.material.uniforms.u.value = u; m.visible = u > 0; }; m.fade = o => m.material.uniforms.o.value = o;
  m.draw(0); return m;
};
/* segment builders */
F.poly = (pts, closed) => { const s = []; const n = pts.length; for (let i = 0; i < n - (closed ? 0 : 1); i++) { const a = pts[i], b = pts[(i + 1) % n]; s.push(a.x, a.y, a.z, b.x, b.y, b.z); } return s; };
F.edges = (geo, x = 0, y = 0, z = 0, thr = 18, ry = 0) => {
  const e = new T.EdgesGeometry(geo, thr).attributes.position.array, s = [], c = Math.cos(ry), n = Math.sin(ry);
  for (let i = 0; i < e.length; i += 3) s.push(e[i] * c + e[i + 2] * n + x, e[i + 1] + y, -e[i] * n + e[i + 2] * c + z); return s;
};
F.boxEdges = (w, h, d, x, y, z, ry) => F.edges(new T.BoxGeometry(w, h, d), x, y, z, 18, ry);
/* a drawn body part: paper-coloured fill plus ink edges, so it hides what is behind it */
F.drawn = (geo, fill, opt, thr = 18) => {
  const g = new T.Group(), f = new T.Mesh(geo, new T.MeshBasicMaterial({ color: fill, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 })), i = F.ink(F.edges(geo, 0, 0, 0, thr), opt);
  g.add(f, i); g.draw = u => { f.visible = u > .5; i.draw(u); }; return g;
};
F.curve = (pts, n) => new T.CatmullRomCurve3(pts, false, 'catmullrom', .5).getPoints(n);
F.tube = (pts, r, c, n = 200) => F.mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), n, r, 8), c);
F.scenes = [];
})();
