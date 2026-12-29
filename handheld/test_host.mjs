// Headless test: runs the game through jsgamelauncher's host session, feeds a scripted pad, saves PNG frames.
import { createHostSession } from './runtime/launcher.js';
import nrsc from '@napi-rs/canvas';
import fs from 'fs';
const GAME = process.env.GAME_DIR || new URL('./game', import.meta.url).pathname;
const out = process.argv[3] || 'shots'; fs.mkdirSync(out, { recursive: true });
const script = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
try { fs.unlinkSync(GAME + '/cmd.txt') } catch (e) { }
const s = await createHostSession(GAME, { width: 640, height: 480, settleMs: 600 });
let pad = {}, cmdN = Date.now();
for (const step of script) {
  if (step.cmd) { fs.writeFileSync(GAME + '/cmd.txt', (++cmdN) + '\n' + step.cmd); for (let i = 0; i < 6; i++) { await s.stepFrame(); await new Promise(r => setTimeout(r, 70)) } }
  if (step.pad !== undefined) { pad = step.pad; s.setInput([pad]) }
  const n = step.frames || 1;
  for (let i = 0; i < n; i++) await s.stepFrame();
  if (step.wait) await new Promise(r => setTimeout(r, step.wait));
  if (step.shot) { const f = s.readFrame(); const c = nrsc.createCanvas(f.width, f.height); const g = c.getContext('2d'); const id = g.createImageData(f.width, f.height); id.data.set(f.data); g.putImageData(id, 0, 0); fs.writeFileSync(`${out}/${step.shot}.png`, c.toBuffer('image/png')); console.log('shot', step.shot) }
}
s.destroy(); process.exit(0);
