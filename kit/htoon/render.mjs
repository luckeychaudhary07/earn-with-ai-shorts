// Render a Funny Day / Horror Toon 2.5D page to MP4 (frames 720x1280 -> 1080x1920), plus the effects WAV.
//   node render.mjs sheet <page.html> <out.jpg> "t1,t2,..."     contact sheet of frames (for QA)
//   node render.mjs video <page.html> <out.mp4> <voice.wav> [fps=30] [music.wav]   full render + mix (voice + fx x0.7 + music from tools/music.py, loudnorm -14)
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
import { spawn, spawnSync } from 'child_process';
import fs from 'fs'; import path from 'path'; import os from 'os';
const [mode, page, out, arg4, arg5, arg6] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--disable-web-security', '--autoplay-policy=no-user-gesture-required'] });
const p = await browser.newPage({ viewport: { width: 760, height: 1400 } });
const errs = []; p.on('pageerror', (e) => errs.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
await p.goto('file://' + path.resolve(page));
await p.waitForFunction('window.__ready === true', null, { timeout: 120000 });
if (errs.length) console.log('PAGE ERRORS:\n' + errs.join('\n'));
const D = await p.evaluate('window.DURATION');
const grab = async (t, q = 0.93) => Buffer.from((await p.evaluate(`(window.seek(${t}), document.getElementById('stage').toDataURL('image/jpeg', ${q}))`)).split(',')[1], 'base64');
if (mode === 'sheet') {
  const ts = arg4.split(',').map(Number), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-'));
  for (let i = 0; i < ts.length; i++) {
    await p.evaluate(`(() => { window.seek(${ts[i]}); const c = document.getElementById('stage').getContext('2d'); c.setTransform(1,0,0,1,0,0); c.fillStyle='#000'; c.fillRect(0,0,150,46); c.fillStyle='#fff'; c.font='700 30px monospace'; c.fillText('${ts[i].toFixed(2)}', 8, 34); })()`);
    fs.writeFileSync(path.join(tmp, `f${String(i).padStart(3, '0')}.jpg`), Buffer.from((await p.evaluate(`document.getElementById('stage').toDataURL('image/jpeg', 0.85)`)).split(',')[1], 'base64'));
  }
  const cols = Math.min(8, ts.length), rows = Math.ceil(ts.length / cols);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(tmp, 'f%03d.jpg'), '-vf', `scale=240:427,tile=${cols}x${rows}:padding=4`, '-frames:v', '1', '-q:v', '3', out]);
  if (r.status) console.log(String(r.stderr)); console.log(out, ts.length, 'frames');
} else if (mode === 'video') {
  const fps = +(arg5 || 30), n = Math.round(D * fps), silent = out.replace(/\.mp4$/, '.silent.mp4'), fxwav = out.replace(/\.mp4$/, '.fx.wav');
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
  const t0 = Date.now();
  for (let i = 0; i < n; i++) { const b = await grab(i / fps); if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once('drain', r)); if (i % 150 === 0) console.log(`${i}/${n} frames ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r));
  const b64 = await p.evaluate(async () => { const r = await window.SFX.render(window.scoreSound, window.DURATION, 48000, { voiceover: true });
    const i16 = new Int16Array(r.inter.length); for (let i = 0; i < r.inter.length; i++) i16[i] = Math.max(-1, Math.min(1, r.inter[i])) * 32767;
    let s = ''; const u8 = new Uint8Array(i16.buffer); for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); });
  const pcm = Buffer.from(b64, 'base64'), hdr = Buffer.alloc(44); hdr.write('RIFF', 0); hdr.writeUInt32LE(36 + pcm.length, 4); hdr.write('WAVE', 8); hdr.write('fmt ', 12); hdr.writeUInt32LE(16, 16); hdr.writeUInt16LE(1, 20); hdr.writeUInt16LE(2, 22); hdr.writeUInt32LE(48000, 24); hdr.writeUInt32LE(48000 * 4, 28); hdr.writeUInt16LE(4, 32); hdr.writeUInt16LE(16, 34); hdr.write('data', 36); hdr.writeUInt32LE(pcm.length, 40);
  fs.writeFileSync(fxwav, Buffer.concat([hdr, pcm]));
  const mus = arg6 && fs.existsSync(arg6); const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', silent, '-i', arg4, '-i', fxwav, ...(mus ? ['-i', arg6] : []), '-filter_complex', '[1:a]aresample=48000,aformat=channel_layouts=stereo[vo];[2:a]volume=0.7[fx];' + (mus ? '[3:a]aresample=48000,aformat=channel_layouts=stereo[mu];[vo][fx][mu]amix=inputs=3' : '[vo][fx]amix=inputs=2') + ':normalize=0:duration=first,loudnorm=I=-14:TP=-1.5[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  if (r.status) console.log(String(r.stderr)); else { fs.rmSync(silent); console.log(out, n, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
}
if (errs.length) console.log('PAGE ERRORS:\n' + errs.join('\n'));
await browser.close();
