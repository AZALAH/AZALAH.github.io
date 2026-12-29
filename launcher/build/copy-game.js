// Copies the game listed in game-manifest.json into launcher/game, so the installer ships with a playable copy.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..', '..'), out = path.join(__dirname, '..', 'game');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'game-manifest.json'), 'utf8'));
fs.rmSync(out, { recursive: true, force: true });
for (const f of manifest.files) {
  const buf = fs.readFileSync(path.join(root, f.p));
  if (crypto.createHash('sha256').update(buf).digest('hex') !== f.h) throw new Error(f.p + ' changed since the manifest was made. Run: node tools/make-manifest.js "What changed"');
  fs.mkdirSync(path.dirname(path.join(out, f.p)), { recursive: true });
  fs.writeFileSync(path.join(out, f.p), buf);
}
fs.copyFileSync(path.join(root, 'game-manifest.json'), path.join(out, 'game-manifest.json'));
console.log(`Copied ${manifest.files.length} game files`);
