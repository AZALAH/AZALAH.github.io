/* Title screen and launcher for the handheld build. */
const TT = { scene: null, sceneName: '', t: 0, menu: 'main', sel: 0, msg: '', music: null, fadeIn: 1, out: 0, go: null, version: '1.0.0', idle: 0 };
function prefsLoad() { try { const p = JSON.parse(localStorage.getItem('hh-prefs') || '{}'); HH.swapAB = !!p.swapAB; TT.still = !!p.still; TT.fps = p.fps || 'auto'; fpsSet(TT.fps) } catch (e) { } }
function prefsSave() { try { localStorage.setItem('hh-prefs', JSON.stringify({ swapAB: HH.swapAB, still: !!TT.still, fps: TT.fps || 'auto' })) } catch (e) { } }
function hasSave() { try { const s = JSON.parse(localStorage.getItem('azalah-save') || 'null'); return !!(s && (s.pos || (s.stats && s.stats.secs > 5))) } catch (e) { return false } }
function saveInfo() {
  try {
    const s = JSON.parse(localStorage.getItem('azalah-save') || 'null'); if (!s) return '';
    const m = Math.floor(((s.stats && s.stats.secs) || 0) / 60);
    return (s.name ? s.name + ' · ' : '') + (m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min') + ' played';
  } catch (e) { return '' }
}
function pickScene(step) {
  const names = AZScenes.names.filter(n => n !== 'waterfall'); let i = names.indexOf(TT.sceneName);
  i = step ? (i + step + names.length) % names.length : Math.floor(Math.random() * names.length);
  if (!step && names.length > 1 && names[i] === TT.sceneName) i = (i + 1) % names.length;
  TT.sceneName = names[i]; TT.scene = AZScenes.make(TT.sceneName);
}
function titleMenu() {
  if (TT.menu === 'main') {
    const m = [];
    if (hasSave()) m.push(['Continue', () => titleGo(true)]);
    m.push([hasSave() ? 'New game' : 'Start', () => { if (hasSave()) { TT.menu = 'confirm'; TT.sel = 0 } else titleGo(false) }]);
    m.push(['Options', () => { TT.menu = 'options'; TT.sel = 0 }]);
    m.push(['Credits', () => { TT.menu = 'credits'; TT.sel = 0 }]);
    m.push(['Quit', () => quitGame()]);
    return m;
  }
  if (TT.menu === 'confirm') return [['Keep my save', () => { TT.menu = 'main'; TT.sel = 1 }], ['Erase it and start over', () => { eraseSave(); titleGo(false) }]];
  if (TT.menu === 'options') return [
    ['Confirm button: ' + (HH.swapAB ? 'B' : 'A'), () => { HH.swapAB = !HH.swapAB; prefsSave() }, true],
    ['Backdrop: ' + (AZScenes.titles[TT.sceneName] || TT.sceneName), d => pickScene(d || 1), true],
    ['Backdrop motion: ' + (TT.still ? 'Off' : 'On'), () => { TT.still = !TT.still; prefsSave() }, true],
    ['Frame rate: ' + ({ auto: 'Auto', 30: '30 fps', 60: '60 fps' }[TT.fps || 'auto']), d => { const o = ['auto', '30', '60'], i = o.indexOf(String(TT.fps || 'auto')); TT.fps = o[(i + (d || 1) + 3) % 3]; fpsSet(TT.fps); prefsSave() }, true],
    ['Back', () => { TT.menu = 'main'; TT.sel = hasSave() ? 2 : 1 }],
  ];
  if (TT.menu === 'credits') return [['Back', () => { TT.menu = 'main'; TT.sel = 3 }]];
  return [];
}
function eraseSave() { ['gallery-visited', 'gallery-all-said', 'gallery-joke', 'azalah-save'].forEach(k => { try { localStorage.removeItem(k) } catch (e) { } }) }
function quitGame() { HH.quitting = true; TT.out = .001; TT.go = () => { try { localStorage.setItem('hh-next', 'quit') } catch (e) { } setTimeout(() => globalThis.close(), 60) } }
function titleGo(cont) {
  sfx(660, .08); TT.out = .001;
  TT.go = () => {
    if (TT.music) { TT.music.pause(); TT.music = null }
    location.hash = cont ? '#continue' : '';
    HH.title = false; FADE.v = 1; startGallery();
  };
}
function sfx(f, d) { try { const a = sharedAC(), o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.value = f; g.gain.setValueAtTime(.05, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + d + .02) } catch (e) { } }
function titleStart() {
  prefsLoad(); try { localStorage.removeItem('hh-next') } catch (e) { }
  pickScene(0); TT.sel = 0; HH.title = true;
  TT.music = new HAudio('assets/music.mp3'); TT.music.loop = true; TT.music.volume = .3; TT.music.play();
}
function titleInput(e, fire) {
  if (TT.out) return;
  const m = titleMenu();
  if (fire === 'up') { TT.sel = (TT.sel + m.length - 1) % m.length; sfx(440, .04) }
  if (fire === 'down') { TT.sel = (TT.sel + 1) % m.length; sfx(440, .04) }
  TT.sel = Math.min(TT.sel, m.length - 1);
  const it = m[TT.sel];
  if ((fire === 'left' || fire === 'right') && it && it[2]) { it[1](fire === 'left' ? -1 : 1); sfx(520, .04) }
  if (e.A && it) { sfx(660, .06); it[1]() }
  if (e.B && TT.menu !== 'main') { TT.menu = 'main'; TT.sel = 0; sfx(330, .05) }
  if (e.L1) pickScene(-1); if (e.R1) pickScene(1);
}
const CREDITS = [
  'Made by Ahmed Salah',
  'azalah.github.io',
  '',
  'Pixel art, music engine and code: Ahmed Salah',
  'Lobby music: "Lofi Chill Vlog Beats" by alex-morgan (Pixabay)',
  'Fonts: VT323 (OFL) and a Minecraft-style pixel font',
  'Piano scores: Mutopia Project, Signature Sound Vienna (CC BY 4.0)',
  'Runtime: jsgamelauncher by Luis Montes (MIT)',
  '',
  'Not an official Minecraft product.',
];
const TCACHE = { key: '', cv: null, bg: null, bgT: -1 };
function drawTitle(g, dt) {
  TT.t += dt; TT.fadeIn = Math.max(0, TT.fadeIn - dt * 1.5);
  /* the backdrop repaints 12 times a second and the menu only when it changes: the R36S has a small CPU */
  if (!TCACHE.bg) { TCACHE.bg = HOST.doc.createElement('canvas'); TCACHE.bg.width = SW; TCACHE.bg.height = SH }
  const bt = TT.still ? 7 : Math.floor(TT.t * 12) / 12;
  if (TT.scene && (bt !== TCACHE.bgT || TCACHE.bgName !== TT.sceneName)) {
    TCACHE.bgT = bt; TCACHE.bgName = TT.sceneName; TT.scene.paint(bt);
    const bg = TCACHE.bg.getContext('2d'), s = SH / 216, w = 384 * s; bg.imageSmoothingEnabled = false; bg.drawImage(TT.scene.canvas, Math.round((SW - w) / 2), 0, Math.round(w), SH);
  }
  g.drawImage(TCACHE.bg, 0, 0);
  const m = titleMenu(), key = [TT.menu, TT.sel, TT.sceneName, m.map(x => x[0]).join('|'), HH.swapAB].join('/');
  if (key !== TCACHE.key) { TCACHE.key = key; titleLayer(m) }
  g.drawImage(TCACHE.cv, 0, 0);
  g.save(); g.translate(300, 120); g.rotate(-.32); const sc = 1 + Math.abs(Math.sin(TT.t * 4)) * .06; g.scale(sc, sc);
  text(g, ['Pocket edition!', 'Now on R36S!', 'Block by block!', 'Coffee included!'][Math.floor(TT.t / 6) % 4], 0, 0, { font: F.small, color: '#ffff55', align: 'center' }); g.restore();
  if (TT.fadeIn > 0) rr(g, 0, 0, SW, SH, 'rgba(0,0,0,' + TT.fadeIn.toFixed(3) + ')');
  if (TT.out) { TT.out += dt * 2.2; rr(g, 0, 0, SW, SH, 'rgba(0,0,0,' + Math.min(1, TT.out).toFixed(3) + ')'); if (TT.out >= 1 && TT.go) { const f = TT.go; TT.go = null; f() } }
}
function titleLayer(m) {
  if (!TCACHE.cv) { TCACHE.cv = HOST.doc.createElement('canvas'); TCACHE.cv.width = SW; TCACHE.cv.height = SH }
  const g = TCACHE.cv.getContext('2d'); g.clearRect(0, 0, SW, SH);
  const grd = g.createLinearGradient(0, 0, SW, 0); grd.addColorStop(0, 'rgba(8,6,18,.88)'); grd.addColorStop(.55, 'rgba(8,6,18,.55)'); grd.addColorStop(1, 'rgba(8,6,18,0)');
  g.fillStyle = grd; g.fillRect(0, 0, SW, SH);
  text(g, 'AHMED', 40, 92, { font: '44px MCPixel', color: C.cream });
  text(g, 'SALAH', 40, 142, { font: '44px MCPixel', color: C.gold });
  rr(g, 42, 158, 236, 3, C.gold);
  text(g, 'THE GALLERY', 42, 184, { font: F.h3, color: C.dim });
  if (TT.menu === 'credits') {
    panel(g, 36, 206, 568, 230, { fill: 'rgba(14,12,30,.94)' });
    CREDITS.forEach((l, i) => text(g, l, 56, 236 + i * 20, { font: i === 0 ? F.h3 : F.bodyS, color: i === 0 ? C.gold : C.cream }));
  }
  const top = TT.menu === 'credits' ? 446 : 222;
  if (TT.menu === 'confirm') text(g, 'Start over? This erases your progress.', 42, 214, { font: F.bodyS, color: C.bad });
  m.forEach(([label], i) => {
    const on = i === TT.sel, y = top + i * 40, w = TT.menu === 'options' ? 360 : 260;
    if (on) { rr(g, 36, y - 4, w, 34, '#000'); rr(g, 38, y - 2, w - 4, 30, C.gold); rr(g, 38, y + 26, w - 4, 2, C.amber) }
    else rr(g, 38, y - 2, w - 4, 30, 'rgba(20,16,40,.7)');
    text(g, (on ? '▶ ' : '') + label, 52, y + 20, { font: F.body, color: on ? C.ink : C.cream, shadow: !on });
    if (on && m[i][2]) text(g, '◀ ▶', 38 + w - 18, y + 20, { font: F.bodyS, color: C.ink, align: 'right', shadow: false });
  });
  if (TT.menu === 'main' && hasSave()) text(g, saveInfo(), 42, top + m.length * 40 + 12, { font: F.bodyS, color: C.dim });
  rr(g, 0, SH - 30, SW, 30, 'rgba(8,6,18,.82)');
  text(g, '▣ ' + (AZScenes.titles[TT.sceneName] || ''), 14, SH - 9, { font: F.bodyS, color: C.dim });
  hints(g, [['A', 'Select'], ['L1 R1', 'Backdrop']], SW - 12, SH - 8, 'right');
  text(g, 'v' + TT.version, SW - 10, 20, { font: F.bodyS, color: 'rgba(255,255,255,.4)', align: 'right', shadow: false });
}
