/* The projector: timeline, camera, portal transitions, captions, controls. Everything is a function of t. */
(() => {
const T = THREE, { clamp, lerp, ss, C } = F, $ = s => document.querySelector(s), TXT = FILM_TEXT;
const START = 3.6, DUR = 14, ZOOM = 3.4, st = F.scenes.map((_, i) => START + i * DUR), TOTAL = st[st.length - 1] + 24;
const stage = $('#stage'), canvas = $('#c'), capBox = $('#caps'), labBox = $('#labs');
/* captions */
const sq = k => `<i class="${k}"></i>`;
capBox.innerHTML = TXT.map(c => `<section class="cap ${c.dark ? 'dk' : ''}"><p class="scale">${c.zoom === '' ? '' : `<b>10<sup>${c.zoom}</sup> m</b> `}<span>${c.at}</span></p><h2>${c.title}</h2><p class="r">${sq('solid')}<span><b>Today</b>${c.today}</span></p><p class="r">${sq('line')}<span><b>By the end of 2031<em>${c.odds}</em></b>${c.then}</span></p><p class="r">${sq('no')}<span><b>The catch</b>${c.catch}</span></p></section>`).join('') +
  `<section class="cap dk" id="fin"><h2>No one knows yet which line we are on.</h2><p>Everything solid in this film already exists. Everything drawn is a forecast, and forecasts about AI have been wrong in both directions.</p></section>`;
const caps = [...capBox.children], rowsOf = caps.map(c => [...c.querySelectorAll('.r')]);

let R, cam, rtM, rtP, quad, qs, qc, W = 1, H = 1, dpr = 1, q = 1, built = [], lay = {};
const U = { M: { value: null }, P: { value: null }, res: { value: new T.Vector2() }, c: { value: new T.Vector2() }, r: { value: 0 }, sA: { value: 1 }, mode: { value: 0 }, rr: { value: new Float32Array(9) }, rc: { value: [] }, bgP: { value: new T.Color() }, sc: { value: new T.Color() }, sk: { value: 0 }, wide: { value: 1 }, seed: { value: 0 }, px: { value: 1 } };
const FRAG = `precision highp float; precision highp sampler2D; in vec2 vUv; out vec4 O; uniform sampler2D M,P; uniform vec2 res,c; uniform float r,sA,sk,wide,seed,px; uniform int mode; uniform float rr[9]; uniform vec3 rc[9]; uniform vec3 bgP,sc;
vec3 enc(vec3 x){return mix(x*12.92,1.055*pow(max(x,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,x));}
float hsh(vec2 p){p=fract(p*vec2(123.34,456.21)+seed);p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){ vec2 p=gl_FragCoord.xy; float d=distance(p,c); vec3 col;
  if(mode==2){ col=rc[8]; } else col=texture(M,vUv).rgb;
  if(mode==1){ col=sc; for(int i=8;i>=0;i--){ float e=rr[i]; col*=1.-.17*(1.-smoothstep(0.,e*.05+6.*px,length(p-c+vec2(-.6,1.)*e*.012)-e))*step(e,d); col=mix(col,rc[i],1.-smoothstep(-.8,.8,d-e)); } }
  if(mode!=1){ float a=wide>.5?1.-smoothstep(.2,.52,vUv.x):1.-smoothstep(.36,.6,vUv.y); col=mix(col,sc,a*sk); }
  if(r>0.){ vec2 u=((p-c)/sA)/res+c0(); vec3 a=textureLod(P,clamp(u,0.,1.),max(0.,log2(1./sA)-.4)).rgb; bvec2 lo=lessThan(u,vec2(0.)),hi=greaterThan(u,vec2(1.)); if(any(lo)||any(hi))a=mix(bgP,a,smoothstep(.9,1.,sA)); vec2 q=min(u,1.-u); a=mix(bgP,a,mix(1.,smoothstep(0.,.07,min(q.x,q.y)),smoothstep(1.,.9,sA))); a=mix(bgP,a,smoothstep(.035,.09,r/res.y));
    float sh=(1.-smoothstep(0.,r*.06+5.*px,length(p-c+vec2(-.6,1.)*r*.015)-r))*step(r,d); col*=1.-.2*sh; col=mix(a,col,smoothstep(-.8,.8,d-r)); }
  col=enc(col); col+=(hsh(floor(p/px))-.5)*.022; O=vec4(col,1.); }`.replace('c0()', 'cen').replace('uniform vec3 bgP,sc;', 'uniform vec3 bgP,sc; uniform vec2 cen;');
U.cen = { value: new T.Vector2() };

const RING = [C.green, C.blue, C.yellow, C.pink, C.mint, C.plum, C.ocean, C.ink];
function size() {
  W = stage.clientWidth; H = stage.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2) * q; const w = Math.round(W * dpr), h = Math.round(H * dpr);
  R.setSize(w, h, false); rtM.setSize(w, h); rtP.setSize(w, h); U.res.value.set(w, h); F.uni.res.value.set(w, h);
  const wide = W > H * 1.05 && W >= 640, b = wide ? W * .345 : 0; lay = wide ? { cx: b + (W - b) / 2, cy: H * .5, u: Math.min((W - b) / 1.2, H / .98) } : { cx: W / 2, cy: H * .245, u: Math.min(W / 1.16, H * .47) };
  lay.wide = wide; F.tall = !wide; F.uni.px.value = U.px.value = dpr * clamp(lay.u / 820, .62, 2); lay.R0 = Math.max(...[[0, 0], [W, 0], [0, H], [W, H]].map(([x, y]) => Math.hypot(x - lay.cx, y - lay.cy)));
  stage.classList.toggle('tall', !wide); U.wide.value = wide ? 1 : 0; stage.style.setProperty('--u', lay.u + 'px'); stage.style.setProperty('--cx', lay.cx + 'px'); stage.style.setProperty('--cy', lay.cy + 'px');
}
const need = i => built[i] ||= F.scenes[i].make();
const FOV = 30, tan = Math.tan(FOV * Math.PI / 360);
/* place the camera for scene i at local time s; cx, cy is where the subject sits on screen */
function aim(i, s, cx = lay.cx, cy = lay.cy) {
  const sc = F.scenes[i], sh = need(i).shot(Math.max(0, s)), fpx = H / 2 / tan, d1 = sh.d * H / lay.u; let d = d1, t = sh.t;
  if (i && s < ZOOM) { const d0 = sc.a * fpx / lay.R0, k = clamp(s / ZOOM), e = k * k * (3 - 2 * k) * .55 + (1 - (1 - k) ** 2.2) * .45; d = d0 * (d1 / d0) ** e; t = sc.anchor.clone().lerp(sh.t, clamp((d - d0) / (d1 - d0))); }
  cam.aspect = W / H; cam.near = Math.max(.005, d * .04); cam.far = d1 * 6 + 120; cam.setViewOffset(W, H, W / 2 - cx, H / 2 - cy, W, H);
  const ce = Math.cos(sh.el); cam.position.set(t.x + Math.sin(sh.az) * ce * d, t.y + Math.sin(sh.el) * d, t.z + Math.cos(sh.az) * ce * d); cam.lookAt(t); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  if (!i) return { d1 }; const p = sc.anchor.clone().project(cam); return { d1, x: (p.x * .5 + .5) * W, y: (p.y * .5 + .5) * H, r: sc.a / Math.max(1e-6, cam.position.distanceTo(sc.anchor)) * fpx };
}
function shoot(i, s, rt, cx, cy) {
  const b = need(i), a = aim(i, s, cx, cy); b.tick(s);
  if (b.scene.fog) { const n = a.d1 * 1.12, f = a.d1 * 2.7; b.scene.fog.near = n; b.scene.fog.far = f; b.scene.traverse(o => { if (o.useFog) o.material.uniforms.fog.value.set(n, f); }); }
  R.setRenderTarget(rt); R.render(b.scene, cam); return a;
}
/* the outgoing world: an iris closes on it, then it shrinks with the disc */
function inner(i, s, r) { const g = clamp((1 - r / lay.R0) * 1.6), cx = lerp(lay.cx, W / 2, g), cy = lerp(lay.cy, H / 2, g); shoot(i, s, rtP, cx, cy); U.cen.value.set(cx / W, 1 - cy / H); U.sA.value = Math.min(1, r / (Math.min(W, H) * .5)); U.bgP.value.set(F.scenes[i].bg); }
const labs = []; const mkLabs = i => labs[i] ||= (need(i).labels || []).map(l => { const e = document.createElement('div'); e.className = 'lab ' + (l.cls || '') + (TXT[i].dark || /dark/.test(l.cls) ? ' dk' : ''); e.innerHTML = l.h; if (l.col) e.style.color = l.col; e.style.opacity = 0; labBox.append(e); return e; });
const tv = new T.Vector3(); let shown = -1;
function frame(t) {
  t = clamp(t, 0, TOTAL); let i = 0; while (i < st.length - 1 && t >= st[i + 1]) i++; const s = t - st[i], last = i === st.length - 1;
  F.uni.beat.value = Math.floor(t * 7) % 97; U.seed.value = (Math.floor(t * 12) % 60) * .013; const capIn = ss(i ? 1.7 : 2.7, i ? 2.7 : 3.5, s), finK = last ? ss(18.6, 19.6, s) : 0;
  let r = 0, mode = 0; U.sc.value.set(F.scenes[i].bg); U.sk.value = .93 * capIn * (last ? 1 - ss(12, 14.5, s) : 1);
  const dive = clamp((t - START) / 2.9);
  if (i === 0 && dive < 1) { mode = 1; const e = dive * dive * (3 - 2 * dive), br = 1 + Math.sin(t * .9) * .008, r0 = lay.u * .135, z = (lay.R0 * 1.02 / r0) ** e * br; r = r0 * z; for (let j = 0; j < 9; j++) U.rr.value[j] = (r0 + lay.u * .0435 * Math.min(8, j + 1)) * z * dpr; U.sc.value.set(C.paper);
    U.c.value.set(lay.cx * dpr, (H - lay.cy) * dpr); inner(0, s, r); aim(0, s); }
  else { if (i && s < ZOOM + .6) { const o = aim(i, s); r = o.r; U.c.value.set(o.x * dpr, o.y * dpr); inner(i - 1, s + DUR, r); } shoot(i, s, rtM); }
  U.r.value = r * dpr; U.mode.value = mode; R.setRenderTarget(null); R.render(qs, qc);
  /* labels: camera still holds this scene's view */
  mkLabs(i); if (shown !== i) { labs.forEach((a, j) => j !== i && a?.forEach(e => e.style.opacity = 0)); shown = i; }
  labs[i].forEach((e, j) => { const l = built[i].labels[j], o = mode || (F.tall && l.wide) ? 0 : ss(l.at, l.at + .5, s) * (1 - ss(l.to - .5, l.to, s)); e.style.opacity = o; if (o > 0) { tv.copy(l.p()).project(cam); e.style.transform = `translate(${((tv.x * .5 + .5) * W).toFixed(1)}px,${((.5 - tv.y * .5) * H).toFixed(1)}px)`; } });
  const cut = [0, 2.4, 6.2, 9.4];
  caps.forEach((c, j) => { const on = j === i ? capIn * (1 - finK) : j === i - 1 ? 1 - ss(0, .55, s) : c.id === 'fin' ? finK : 0; c.style.opacity = on; c.style.visibility = on > .01 ? 'visible' : 'hidden'; if (j === i) rowsOf[j].forEach((e, n) => { const k = ss(cut[n + 1], cut[n + 1] + .7, s - (i ? 0 : .8)); e.style.opacity = k; e.style.transform = `translateY(${(1 - k) * 10}px)`; }); });
  const tk = 1 - ss(START - .2, START + .7, t); $('#title').style.opacity = tk; $('#title').style.visibility = tk > .01 ? 'visible' : 'hidden';
  $('#seek').value = t; $('#seek').style.setProperty('--p', t / TOTAL * 100 + '%'); const mm = x => Math.floor(x / 60) + ':' + String(Math.floor(x % 60)).padStart(2, '0'); $('#clock').textContent = mm(t) + ' / ' + mm(TOTAL); $('#seek').setAttribute('aria-valuetext', t < START ? 'Title' : TXT[i].title); return i;
}
/* player */
let t = 0, playing = false, lastNow = 0, idle = 0, slow = 0, dirty = true;
const setPlay = p => { if (p && t >= TOTAL - .05) t = 0; playing = p; stage.classList.toggle('on', p); $('#play').setAttribute('aria-label', p ? 'Pause' : 'Play'); $('#play').classList.toggle('pause', p); dirty = true; p ? SCORE.start(t) : SCORE.stop(); };
const seek = x => { t = clamp(x, 0, TOTAL); dirty = true; if (playing) SCORE.start(t); };
const step = d => { const marks = [0, ...st.map(x => x + 3.2)]; if (d > 0) seek(marks.find(m => m > t + .3) ?? TOTAL); else seek([...marks].reverse().find(m => m < t - 2) ?? 0); };
function loop(now) { requestAnimationFrame(loop); const dt = Math.min(.1, (now - lastNow) / 1000); lastNow = now; const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  if (playing) { t += dt; if (t >= TOTAL) { t = TOTAL; setPlay(false); } SCORE.tick(t, st, TOTAL); if (dt > .034) slow++; else slow = Math.max(0, slow - .5); if (slow > 40 && q > .5) { q *= .8; slow = 0; size(); } }
  if (playing || dirty) { frame(t); dirty = false; } else if (t === 0 && !still && scrollY < H) { idle += dt; idleFrame(); } }
let ip = 0; function idleFrame() { if (++ip % 2) return; const b = built[0]; if (!b) return; const s = Math.sin(idle * .5) * 2 + 2; F.uni.beat.value = Math.floor(idle * 7) % 97; const tick = b.tick; b.tick = () => tick(s < 0 ? 0 : s * .55); frame(0); b.tick = tick; }
function boot() {
  try { R = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: !!window.CAPTURE }); if (!R.capabilities.isWebGL2) throw 0; } catch (e) { stage.classList.add('nogl'); return; }
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap; R.outputColorSpace = T.LinearSRGBColorSpace; cam = new T.PerspectiveCamera(FOV, 1, .1, 1000);
  rtM = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4 }); rtP = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }); U.M.value = rtM.texture; U.P.value = rtP.texture; U.rc.value = [...RING, C.ink].map(c => new T.Color(c));
  qs = new T.Scene(); qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, depthTest: false, depthWrite: false, vertexShader: 'out vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: FRAG })); quad.frustumCulled = false; qs.add(quad);
  size(); frame(0); addEventListener('resize', () => { size(); dirty = true; }); new ResizeObserver(() => { size(); dirty = true; }).observe(stage);
  if (window.CAPTURE) { window.FILM = { frame, TOTAL, st, size, built, U }; return; }
  let k = 1; const warm = () => { if (k >= st.length) return; if (!playing) { shoot(k, 5, rtM); dirty = true; } else need(k); k++; setTimeout(warm, 60); }; setTimeout(warm, 500); requestAnimationFrame(loop);
  $('#go').onclick = () => setPlay(true); $('#play').onclick = () => setPlay(!playing); $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);  $('#seek').oninput = e => seek(+e.target.value);
  $('#snd').onclick = e => { SCORE.on = !SCORE.on; $('#snd').classList.toggle('off', !SCORE.on); $('#snd').setAttribute('aria-label', SCORE.on ? 'Mute' : 'Unmute'); playing && SCORE.on ? SCORE.start(t) : SCORE.stop(); };
  $('#full').onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : $('#film').requestFullscreen?.(); p?.catch?.(() => {}); };
  canvas.onclick = () => t > 0 && setPlay(!playing);
  addEventListener('keydown', e => { if (e.metaKey || e.ctrlKey || e.altKey || /^(A|BUTTON|INPUT)$/.test(e.target.tagName) && !(e.target.id === 'seek' && e.key === ' ')) return; if (scrollY > H * .6) return; if (e.key === ' ') { e.preventDefault(); setPlay(!playing); } if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  document.addEventListener('visibilitychange', () => document.hidden && playing && setPlay(false));
  document.querySelectorAll('[data-jump]').forEach(b => b.onclick = () => { seek(st[+b.dataset.jump] + 3.2); scrollTo({ top: 0, behavior: 'smooth' }); setPlay(true); });
}
/* notes under the film */
$('#notes').innerHTML = TXT.map((c, i) => `<article style="--g:${F.scenes[i].bg};--f:${c.dark ? '#10131c' : '#fbf8f0'}"><button data-jump="${i}" aria-label="Play this part: ${c.title}"><b>${c.zoom === '' ? '2031' : `10<sup>${c.zoom}</sup> m`}</b><span>${c.at}</span></button><div><h3>${c.title}</h3><p class="odds">${c.odds} by the end of 2031</p><p>${c.note}</p><ul>${c.src.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul></div></article>`).join('');
boot();
})();
