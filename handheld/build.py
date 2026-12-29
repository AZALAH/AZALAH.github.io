#!/usr/bin/env python3
"""Builds the R36S handheld edition from the website's gallery.html.
Usage: python3 build.py <site repo> <out game dir>"""
import json, os, re, shutil, subprocess, sys

ARGS = [a for a in sys.argv[1:] if not a.startswith('--')]
SITE = ARGS[0] if len(ARGS) > 0 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = ARGS[1] if len(ARGS) > 1 else os.path.join(os.path.dirname(os.path.abspath(__file__)), 'game')
HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src')

html = open(os.path.join(SITE, 'gallery.html'), encoding='utf-8').read()
b0 = html.index('<body'); b0 = html.index('>', b0) + 1
s0 = html.index('<script', b0)
body = html[b0:s0]
js = html[html.index('>', html.rindex('<script')) + 1:html.rindex('</script>')]
scenes = '\n'.join(open(os.path.join(SITE, 'assets', f), encoding='utf-8').read() for f in ('scenes.js', 'people.js', 'crowd.js', 'sound.js'))

# handheld-only changes to the gallery code; each must match exactly once
PATCHES = [
    ("cv.width=W;cv.height=H;for(const k of GFX", "SI=1;SO=1;cv.width=W;cv.height=H;for(const k of GFX"),
    ("function renderSky(){\n", "function renderSky(){if(window.azalahHandheld){const q=Math.floor(time*5);if(q===renderSky.q)return;renderSky.q=q}\n"),
    ("querySelectorAll('button:not([disabled]),a[href]')", "querySelectorAll('button:not([disabled]),a[href],input')"),
    ("if(document.fullscreenEnabled||inLauncher)add(pmBtn('Toggle fullscreen',toggleFull));", ""),
    ("[['','Keyboard','Controller'],['Walk','A D or ← →','Stick or D-pad'],['Interact, confirm','E, Enter or Space','A'],['Back, stand up','Esc','B'],['Pause','Esc or P','Start'],['Every exhibit','Pause menu','Y'],['Change song at the piano','← →','LB RB'],['Perform at the piano','P, then D F J K','X, then D-pad and X B'],['Play along','1 to 8','Keyboard only'],['Fullscreen','F11 or F','Settings']]",
     "[['','R36S'],['Walk','D-pad or left stick'],['Talk, look, confirm','A'],['Back, stand up','B'],['Pause menu','START'],['Every exhibit','Y'],['Controls help','SELECT'],['Change song at the piano','L1 R1'],['Perform at the piano','X'],['Play the notes','D-pad left/right, X and B']]"),
    ("'Progress saves by itself in this '+(inLauncher?'app':'browser')+'.'", "'Progress saves by itself on the SD card.'"),
    ("pmBtn('Quit to desktop',", "pmBtn('Quit to the R36S menu',"),
]
for a, b in PATCHES:
    n = js.count(a)
    if n != 1:
        sys.exit(f'patch matched {n} times: {a[:80]}')
    js = js.replace(a, b)

parts = [open(os.path.join(SRC, f), encoding='utf-8').read() for f in ('shim.js', 'ui.js', 'title.js')]
DEV = '--dev' in sys.argv
main = '\n'.join(parts) + ("\nlocation.search='?dev';PROF.on=true;\nlet __cmdN=0;setInterval(()=>{fetch('cmd.txt').then(r=>r.ok?r.text():'').then(t=>{if(!t)return;const [n,...src]=t.split('\\n');if(+n<=__cmdN)return;__cmdN=+n;let out;try{out=globalThis.__ev?globalThis.__ev(src.join('\\n')):'no __ev'}catch(e){out='ERR '+e.message}console.log('@@ '+JSON.stringify(out))}).catch(()=>{})},150);\n" if DEV else '') + f"""
const BODY_HTML = {json.dumps(body)};
parseHTML(BODY_HTML, BODY);
(function () {{
  const old = BYID.get('game'); const scr = mkCanvas(GW, GH); scr.id = 'game'; GAMECV = scr;
  if (old && old.parentNode) {{ old.parentNode.insertBefore(scr, old); old.remove() }}
  BYID.set('game', scr);
}})();
function startGallery() {{
  (function (window, self, document, location, history, navigator, requestAnimationFrame, cancelAnimationFrame, addEventListener, removeEventListener, innerWidth, innerHeight, devicePixelRatio, Audio, AudioContext, webkitAudioContext, matchMedia, open) {{
{scenes}
;
{js}
  }}).call(window, window, window, document, location, history, navigator, requestAnimationFrame, cancelAnimationFrame, window.addEventListener, window.removeEventListener, GW, GH, 1, HAudio, AudioCtxShared, AudioCtxShared, window.matchMedia, () => null);
}}
const AZScenes = (function (window, document) {{
{scenes}
;return window.AZScenes }})({{}}, document);
BEFORE.push(uiInput);
AFTER.push(paint);
loadFonts().then(() => {{ titleStart(); HOST.raf(frame) }});
"""
os.makedirs(OUT, exist_ok=True)
open(os.path.join(OUT, 'main.js'), 'w', encoding='utf-8').write(main)
json.dump({'name': 'azalah-gallery', 'version': '1.0.0', 'main': 'main.js', 'type': 'module'}, open(os.path.join(OUT, 'package.json'), 'w'))

A = os.path.join(OUT, 'assets'); os.makedirs(A, exist_ok=True)
for d in ('gallery', 'photos', 'slides', 'songs'):
    shutil.copytree(os.path.join(SITE, 'assets', d), os.path.join(A, d), dirs_exist_ok=True)
for f in ('minecraft.ttf', 'vt323.ttf', 'props.png', 'props.json', 'vt323-OFL.txt'):
    shutil.copy(os.path.join(SITE, 'assets', f), A)
for f in ('music.mp3', 'narration.mp3'):
    dst = os.path.join(A, f)
    if not os.path.exists(dst):
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(SITE, 'assets', f), '-ac', '1', '-ar', '32000', '-b:a', '64k', dst], check=True)
for extra in ('voice',):
    p = os.path.join(SITE, 'assets', extra)
    if os.path.isdir(p):
        shutil.copytree(p, os.path.join(A, extra), dirs_exist_ok=True)
print('built', OUT, len(main) // 1024, 'KB main.js')
