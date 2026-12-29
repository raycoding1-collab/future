/* Renders the film to one-zoom-to-2031.mp4, frame by frame, with its score.
   usage: node tools/render-video.cjs [workers=4] [width=1280] [height=720] [fps=24]
   Needs Playwright (with Chromium) and ffmpeg with libx264. */
const { chromium } = require('playwright'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync, spawn } = require('child_process');
const [workers, W, H, FPS] = [4, 1280, 720, 24].map((d, i) => +process.argv[2 + i] || d), root = path.join(__dirname, '..'), out = path.join(root, 'one-zoom-to-2031.mp4');
// the light denoise removes the film grain, which would otherwise make the file five times larger
const tmp = fs.mkdtempSync(path.join(process.env.RENDER_TMP || os.tmpdir(), 'zoom-'));
const open = async () => { const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }); const p = await b.newPage({ viewport: { width: W, height: H } }); await p.addInitScript(() => { window.CAPTURE = 1; }); await p.goto('file://' + path.join(root, 'index.html')); await p.addStyleTag({ content: '#bar,#go{display:none!important}' }); await p.evaluate(() => document.fonts.ready.then(() => FILM.size())); return [b, p]; };
(async () => {
  const [b, p] = await open(), total = await p.evaluate(() => FILM.TOTAL), frames = Math.ceil(total * FPS);
  const wav = await p.evaluate(async () => { const a = await SCORE.render(FILM.st, FILM.TOTAL), n = a.length, d = new DataView(new ArrayBuffer(44 + n * 4)), s = (o, t) => [...t].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); d.setUint32(4, 36 + n * 4, true); s(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 2, true); d.setUint32(24, 44100, true); d.setUint32(28, 176400, true); d.setUint16(32, 4, true); d.setUint16(34, 16, true); s(36, 'data'); d.setUint32(40, n * 4, true); const L = a.getChannelData(0), R = a.getChannelData(1); for (let i = 0; i < n; i++) { d.setInt16(44 + i * 4, Math.max(-1, Math.min(1, L[i])) * 32767, true); d.setInt16(46 + i * 4, Math.max(-1, Math.min(1, R[i])) * 32767, true); } let r = ''; const u = new Uint8Array(d.buffer); for (let i = 0; i < u.length; i += 32768) r += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(r); });
  fs.writeFileSync(path.join(tmp, 'a.wav'), Buffer.from(wav, 'base64')); await b.close(); console.log('audio done,', frames, 'frames');
  let next = 0; const CH = 96;
  await Promise.all(Array.from({ length: workers }, async () => { const [b, p] = await open(); while (next < frames) { const from = next; next += CH; for (let f = from; f < Math.min(frames, from + CH); f++) { await p.evaluate(t => FILM.frame(t), f / FPS); await p.screenshot({ type: 'jpeg', quality: 94, path: path.join(tmp, String(f).padStart(5, '0') + '.jpg') }); } console.log('to', Math.min(frames, from + CH), Math.round(process.uptime()) + 's'); } await b.close(); }));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-framerate', FPS, '-i', path.join(tmp, '%05d.jpg'), '-i', path.join(tmp, 'a.wav'), '-vf', 'hqdn3d=4:3:9:9', '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', out]);
  fs.rmSync(tmp, { recursive: true }); console.log('wrote', out);
})();
