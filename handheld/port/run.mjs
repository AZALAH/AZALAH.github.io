// Entry point on the handheld: quiet logging, saves on the SD card, then start the game.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const debug = process.env.AZ_DEBUG === '1';
const keep = /FPS|error|Error|fail|Fail|EGL|SDL|appWindow|controller|Controller|gamepad|Gamepad|joystick/;
const log = console.log.bind(console);
console.log = (...a) => {
  if (debug) return log(...a);
  try { const s = a.map(x => typeof x === 'string' ? x : '').join(' '); if (keep.test(s)) log(...a.map(x => typeof x === 'string' && x.length > 300 ? x.slice(0, 300) + '…' : x)) } catch (e) { }
};
console.info = console.log;

const { launch } = await import(path.join(here, 'runtime', 'launcher.js'));
await launch(path.join(here, 'game'), { fullscreen: true, integerScaling: false, showFps: process.env.AZ_FPS === '1' });
