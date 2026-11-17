#!/usr/bin/env python3
"""Assembles the SD-card folder: ports/AZALAH Gallery.sh + ports/azalah/.
Usage: python3 pack.py [--arch arm64|x64] [--out DIR] [--zip]"""
import os, re, shutil, subprocess, sys, json

HERE = os.path.dirname(os.path.abspath(__file__))
arch = 'x64' if '--arch' in sys.argv and sys.argv[sys.argv.index('--arch') + 1] == 'x64' else 'arm64'
out = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(HERE, 'dist', arch)
ports = os.path.join(out, 'ports'); G = os.path.join(ports, 'azalah')
shutil.rmtree(out, ignore_errors=True); os.makedirs(G)

# runtime: jsgamelauncher sources + node_modules, minus WebGL, plus a frame pacer
R = os.path.join(G, 'runtime')
shutil.copytree(os.path.join(HERE, 'runtime'), R, symlinks=False, ignore_dangling_symlinks=True,
                ignore=shutil.ignore_patterns('.bin', '.git', 'media', 'docs', 'installers', 'knulli', 'systems', '*.md', 'native-gles', 'test', 'tests', 'examples', 'canvas-linux-x64-*'))
L = os.path.join(R, 'launcher.js'); s = open(L).read()
def sub(a, b):
    global s
    assert s.count(a) == 1, a[:60]; s = s.replace(a, b)
sub("let integerScaling = false;", "let integerScaling = false;\nlet hhNext = 0, hhFrameMs = 1000 / 60;")
sub("    launcherDraw();\n    setImmediate(launcherLoop);", "    launcherDraw();\n    { const now = performance.now(); hhNext = Math.max(hhNext + hhFrameMs, now - hhFrameMs); const w = hhNext - now; if (w > 1) setTimeout(launcherLoop, w); else setImmediate(launcherLoop); }")
s = re.sub(r"(function buildRealmGlobals\(\) \{\s*return \{)", r"\1\n    __hhSetFps: (n) => { hhFrameMs = 1000 / Math.max(10, Math.min(60, +n || 60)); },", s, count=1)
assert '__hhSetFps' in s, 'realm globals hook'
open(L, 'w').write(s)

W = os.path.join(R, 'node_modules', 'webgl-node'); shutil.rmtree(W)
os.makedirs(W)
json.dump({'name': 'webgl-node', 'version': '0.0.0-handheld', 'type': 'module', 'main': 'index.mjs', 'exports': {'.': './index.mjs'}}, open(os.path.join(W, 'package.json'), 'w'))
open(os.path.join(W, 'index.mjs'), 'w').write("export class WebGL2RenderingContext {}\nexport function createWebGL2Context() { throw new Error('WebGL is not used on the handheld build') }\n")

NM = os.path.join(R, 'node_modules')
sdl_dist = os.path.join(NM, '@kmamal', 'sdl', 'dist')
if arch == 'arm64':
    X = os.path.join(HERE, 'arm', 'x')
    shutil.rmtree(sdl_dist); os.makedirs(sdl_dist)
    shutil.copy(os.path.join(X, 'sdl', 'sdl.node'), sdl_dist)
    shutil.copy(os.path.join(HERE, 'sdlbuild', 'b', 'libSDL2.stripped'), os.path.join(sdl_dist, 'libSDL2-2.0.so.0'))
    cv = os.path.join(NM, '@napi-rs', 'canvas-linux-arm64-gnu'); shutil.copytree(os.path.join(X, 'napi-rs-canvas-linux-arm64-gnu-1.1.1', 'package'), cv)
    shutil.copy(os.path.join(X, 'node-linux-arm64-22.23.4', 'package', 'bin', 'node'), os.path.join(G, 'node'))
else:
    shutil.copytree(os.path.join(HERE, 'runtime', 'node_modules', '@napi-rs', 'canvas-linux-x64-gnu'), os.path.join(NM, '@napi-rs', 'canvas-linux-x64-gnu'))
    shutil.copy(shutil.which('node'), os.path.join(G, 'node'))
os.chmod(os.path.join(G, 'node'), 0o755)

shutil.copytree(os.path.join(HERE, 'game'), os.path.join(G, 'game'), ignore=shutil.ignore_patterns('cmd.txt'))
shutil.copy(os.path.join(HERE, 'port', 'run.mjs'), G)
sh = os.path.join(ports, 'AZALAH Gallery.sh'); shutil.copy(os.path.join(HERE, 'port', 'AZALAH Gallery.sh'), sh); os.chmod(sh, 0o755)
open(os.path.join(G, 'README.txt'), 'w').write(open(os.path.join(HERE, 'port', 'README.txt')).read())
for lic in ('LICENSE',):
    p = os.path.join(HERE, 'runtime', lic)
    if os.path.exists(p): shutil.copy(p, os.path.join(G, 'LICENSE-jsgamelauncher.txt'))

if '--zip' in sys.argv:
    z = os.path.join(HERE, 'dist', f'AZALAH-Gallery-R36S.zip')
    if os.path.exists(z): os.remove(z)
    subprocess.run(['zip', '-q', '-r', '-9', z, 'ports'], cwd=out, check=True)
    print('zip', z, os.path.getsize(z) // (1024 * 1024), 'MB')
print('packed', out)
