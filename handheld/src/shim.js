/* Handheld runtime shim: a small in-memory DOM so the gallery's UI code runs without a browser.
   Nothing here is drawn directly; src/ui.js paints the tree onto the screen canvas. */
const HOST = {
  doc: globalThis.document,
  raf: globalThis.requestAnimationFrame.bind(globalThis),
  addEL: globalThis.addEventListener.bind(globalThis),
  Image: globalThis.Image,
  FontFace: globalThis.FontFace,
  AC: globalThis.AudioContext,
};
const SCREEN = HOST.doc.getElementById('screen');
const SW = 640, SH = 480, GW = 320, GH = 240;
let GAMECV = null;

const VOID = new Set(['INPUT', 'IMG', 'BR', 'HR', 'META', 'LINK']);
let FOCUS = null;
const BYID = new Map();

class TextNode {
  constructor(t) { this.nodeType = 3; this.data = String(t); this.parentNode = null }
  get textContent() { return this.data }
  set textContent(v) { this.data = String(v) }
  remove() { if (this.parentNode) this.parentNode.removeChild(this) }
}
function mkStyle() { const st = {}; Object.defineProperties(st, { setProperty: { value(k, v) { st[k] = v } }, removeProperty: { value(k) { delete st[k] } }, getPropertyValue: { value(k) { return st[k] || '' } } }); return st }
class ClassList {
  constructor(el) { this.el = el; this.set = new Set() }
  add(...c) { c.forEach(x => this.set.add(x)) }
  remove(...c) { c.forEach(x => this.set.delete(x)) }
  toggle(c, f) { const on = f === undefined ? !this.set.has(c) : !!f; if (on) this.set.add(c); else this.set.delete(c); return on }
  contains(c) { return this.set.has(c) }
  get length() { return this.set.size }
  toString() { return [...this.set].join(' ') }
}
class El {
  constructor(tag) {
    this.nodeType = 1; this.tagName = String(tag).toUpperCase(); this.nodeName = this.tagName;
    this.childNodes = []; this.parentNode = null; this.attrs = {}; this._hidden = false;
    this.style = mkStyle(); this.dataset = {}; this.classList = new ClassList(this); this._ls = {};
    this.disabled = false; this.value = ''; this._id = ''; this.scrollTop = 0; this.offsetWidth = 100; this.offsetHeight = 20;
  }
  get id() { return this._id }
  set id(v) { if (this._id && BYID.get(this._id) === this) BYID.delete(this._id); this._id = String(v); if (v) BYID.set(this._id, this) }
  get hidden() { return this._hidden }
  set hidden(v) { this._hidden = !!v; if (v && FOCUS && this.contains(FOCUS)) FOCUS = null }
  get className() { return this.classList.toString() }
  set className(v) { this.classList.set = new Set(String(v).split(/\s+/).filter(Boolean)) }
  get children() { return this.childNodes.filter(n => n.nodeType === 1) }
  get firstChild() { return this.childNodes[0] || null }
  get firstElementChild() { return this.children[0] || null }
  get lastElementChild() { const c = this.children; return c[c.length - 1] || null }
  get parentElement() { return this.parentNode && this.parentNode.nodeType === 1 ? this.parentNode : null }
  get nextElementSibling() { if (!this.parentNode) return null; const c = this.parentNode.children; return c[c.indexOf(this) + 1] || null }
  get previousElementSibling() { if (!this.parentNode) return null; const c = this.parentNode.children; return c[c.indexOf(this) - 1] || null }
  get textContent() { return this.childNodes.map(n => n.textContent).join('') }
  set textContent(v) { this.childNodes.forEach(n => n.parentNode = null); this.childNodes = []; if (v !== '' && v != null) this.appendChild(new TextNode(v)) }
  get innerText() { return this.textContent }
  set innerText(v) { this.textContent = v }
  get innerHTML() { return this.textContent }
  set innerHTML(v) { this.textContent = ''; parseHTML(String(v), this) }
  appendChild(n) { if (typeof n === 'string') n = new TextNode(n); if (n.parentNode) n.parentNode.removeChild(n); n.parentNode = this; this.childNodes.push(n); return n }
  append(...ns) { ns.forEach(n => this.appendChild(n)) }
  prepend(...ns) { ns.reverse().forEach(n => { if (typeof n === 'string') n = new TextNode(n); if (n.parentNode) n.parentNode.removeChild(n); n.parentNode = this; this.childNodes.unshift(n) }) }
  insertBefore(n, ref) { if (!ref) return this.appendChild(n); if (n.parentNode) n.parentNode.removeChild(n); n.parentNode = this; this.childNodes.splice(this.childNodes.indexOf(ref), 0, n); return n }
  removeChild(n) { const i = this.childNodes.indexOf(n); if (i >= 0) this.childNodes.splice(i, 1); n.parentNode = null; if (FOCUS && n.contains && n.contains(FOCUS)) FOCUS = null; return n }
  replaceChildren(...ns) { this.textContent = ''; this.append(...ns) }
  remove() { if (this.parentNode) this.parentNode.removeChild(this) }
  contains(n) { while (n) { if (n === this) return true; n = n.parentNode } return false }
  setAttribute(k, v) { v = String(v); this.attrs[k] = v; if (k === 'id') this.id = v; else if (k === 'class') this.className = v; else if (k === 'disabled') this.disabled = true; else if (k === 'hidden') this.hidden = true; else if (k.startsWith('data-')) this.dataset[k.slice(5).replace(/-([a-z])/g, (m, c) => c.toUpperCase())] = v }
  getAttribute(k) { if (k === 'id') return this.id || null; if (k === 'class') return this.className; if (k.startsWith('data-')) { const d = this.dataset[k.slice(5).replace(/-([a-z])/g, (m, c) => c.toUpperCase())]; return d === undefined ? null : d } return k in this.attrs ? this.attrs[k] : null }
  hasAttribute(k) { return this.getAttribute(k) !== null || (k === 'disabled' && this.disabled) }
  removeAttribute(k) { delete this.attrs[k]; if (k === 'disabled') this.disabled = false; if (k === 'hidden') this.hidden = false }
  addEventListener(t, f) { (this._ls[t] = this._ls[t] || []).push(f) }
  removeEventListener(t, f) { if (this._ls[t]) this._ls[t] = this._ls[t].filter(x => x !== f) }
  dispatchEvent(ev) { ev.target = ev.target || this; ev.currentTarget = this; (this._ls[ev.type] || []).slice().forEach(f => f.call(this, ev)); const h = this['on' + ev.type]; if (typeof h === 'function') h.call(this, ev); if (ev.bubbles && !ev._stop && this.parentNode && this.parentNode.dispatchEvent) this.parentNode.dispatchEvent(ev); return !ev.defaultPrevented }
  click() { if (this.disabled) return; this.dispatchEvent(mkEvent('click', { detail: 0, bubbles: true, clientX: 0, clientY: 0 })) }
  focus() { FOCUS = this }
  blur() { if (FOCUS === this) FOCUS = null }
  select() { }
  scrollIntoView() { }
  setPointerCapture() { }
  getBoundingClientRect() { return { left: 0, top: 0, right: 100, bottom: 20, width: 100, height: 20, x: 0, y: 0 } }
  querySelector(s) { return qsa(this, s, true)[0] || null }
  querySelectorAll(s) { return qsa(this, s, false) }
  closest(s) { let n = this; while (n && n.nodeType === 1) { if (matches(n, s)) return n; n = n.parentNode } return null }
  matches(s) { return matches(this, s) }
  get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === BODY || n === DOCEL }
}
function mkEvent(type, o) { return Object.assign({ type, defaultPrevented: false, preventDefault() { this.defaultPrevented = true }, stopPropagation() { this._stop = true }, stopImmediatePropagation() { this._stop = true } }, o || {}) }

/* canvases and images are real host objects wearing element clothes */
function dress(obj, tag) {
  const e = new El(tag);
  for (const k of Object.getOwnPropertyNames(e)) if (!(k in obj) || k === 'style') try { obj[k] = e[k] } catch (x) { }
  obj.style = mkStyle();
  obj.classList = new ClassList(obj);
  const P = El.prototype;
  for (const k of Object.getOwnPropertyNames(P)) {
    if (k === 'constructor' || k === 'width' || k === 'height') continue;
    const d = Object.getOwnPropertyDescriptor(P, k);
    try { Object.defineProperty(obj, k, d) } catch (x) { }
  }
  return obj;
}
function mkCanvas(w, h) { const c = HOST.doc.createElement('canvas'); c.width = w || 300; c.height = h || 150; return dress(c, 'canvas') }
class ImgEl extends El {
  constructor() { super('img'); this._src = ''; this.img = null; this.complete = false; this.naturalWidth = 0; this.naturalHeight = 0 }
  get src() { return this._src }
  set src(v) {
    this._src = String(v); this.complete = false; const im = new HOST.Image(); this.img = im;
    im.onload = () => { this.complete = true; this.naturalWidth = im.width; this.naturalHeight = im.height; this.width = im.width; this.height = im.height; this.dispatchEvent(mkEvent('load')) };
    im.onerror = () => this.dispatchEvent(mkEvent('error'));
    im.src = this._src.replace(/^\.?\//, '');
  }
}

/* small HTML parser, enough for the gallery's own markup */
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', times: '×', hellip: '…', mdash: '—', ndash: '–', larr: '←', rarr: '→', uarr: '↑', darr: '↓' };
const unent = s => s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : (ENT[e] !== undefined ? ENT[e] : m));
function parseHTML(src, root) {
  const re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)((?:\s+[^\s=>/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*\/?>|([^<]+)/g;
  let cur = root, m;
  while ((m = re.exec(src))) {
    if (m[0].startsWith('<!--')) continue;
    if (m[3] !== undefined) { const t = unent(m[3]); if (t.trim() || (cur.childNodes.length && /\S/.test(cur.textContent))) cur.appendChild(new TextNode(t.replace(/\s+/g, ' '))); continue }
    const tag = m[1].toUpperCase();
    if (m[0][1] === '/') { let n = cur; while (n && n !== root && n.tagName !== tag) n = n.parentNode; if (n && n !== root) cur = n.parentNode; continue }
    const el = makeEl(tag.toLowerCase());
    const ar = /([^\s=>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g; let a;
    while ((a = ar.exec(m[2] || ''))) { const v = a[2] ?? a[3] ?? a[4] ?? ''; el.setAttribute(a[1], unent(v)) }
    if (el.attrs.src && el instanceof ImgEl) el.src = el.attrs.src;
    if (el.attrs.value !== undefined) el.value = el.attrs.value;
    if (el.attrs.width && el.getContext) el.width = +el.attrs.width;
    if (el.attrs.height && el.getContext) el.height = +el.attrs.height;
    cur.appendChild(el);
    if (!VOID.has(tag) && !m[0].endsWith('/>')) cur = el;
  }
}
function makeEl(tag) {
  tag = String(tag).toLowerCase();
  if (tag === 'canvas') return mkCanvas();
  if (tag === 'img') return new ImgEl();
  const e = new El(tag);
  if (tag === 'input') { e.type = 'text'; e.maxLength = 64; e.selectionStart = 0 }
  if (tag === 'a') e.href = '';
  return e;
}

/* tiny selector engine: tag, #id, .class, [attr], [attr="v"], :not(...), descendant, comma */
function parseCompound(s) {
  const c = { tag: null, id: null, cls: [], attrs: [], not: [] }; let i = 0;
  const m = s.match(/^[a-zA-Z*][a-zA-Z0-9-]*/); if (m) { c.tag = m[0] === '*' ? null : m[0].toUpperCase(); i = m[0].length }
  while (i < s.length) {
    const ch = s[i];
    if (ch === '#' || ch === '.') { const r = s.slice(i + 1).match(/^[\w-]+/); if (ch === '#') c.id = r[0]; else c.cls.push(r[0]); i += 1 + r[0].length }
    else if (ch === '[') { const j = s.indexOf(']', i); const r = s.slice(i + 1, j).match(/^([\w-]+)(?:([~^$*]?=)["']?([^"']*)["']?)?$/); c.attrs.push([r[1], r[2], r[3]]); i = j + 1 }
    else if (s.startsWith(':not(', i)) { let d = 1, j = i + 5; while (j < s.length && d) { if (s[j] === '(') d++; else if (s[j] === ')') d--; j++ } c.not.push(parseCompound(s.slice(i + 5, j - 1))); i = j }
    else if (ch === ':') { const r = s.slice(i + 1).match(/^[\w-]+/); i += 1 + r[0].length }
    else i++;
  }
  return c;
}
function matchC(el, c) {
  if (el.nodeType !== 1) return false;
  if (c.tag && el.tagName !== c.tag) return false;
  if (c.id && el.id !== c.id) return false;
  for (const k of c.cls) if (!el.classList.contains(k)) return false;
  for (const [k, op, v] of c.attrs) { const a = k === 'disabled' ? (el.disabled ? '' : null) : el.getAttribute(k); if (a === null) return false; if (op === '=' && a !== v) return false }
  for (const n of c.not) if (matchC(el, n)) return false;
  return true;
}
function splitSel(s) { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (ch === ',' && !d) { out.push(cur.trim()); cur = '' } else cur += ch } out.push(cur.trim()); return out }
function splitDesc(s) { const out = []; let d = 0, cur = ''; for (const ch of s) { if (ch === '(' || ch === '[') d++; if (ch === ')' || ch === ']') d--; if (/\s/.test(ch) && !d) { if (cur) out.push(cur); cur = '' } else cur += ch } if (cur) out.push(cur); return out.filter(x => x !== '>') }
const SELC = new Map();
function compile(s) { if (!SELC.has(s)) SELC.set(s, splitSel(s).map(p => splitDesc(p).map(parseCompound))); return SELC.get(s) }
function matchChain(el, chain, root) {
  if (!matchC(el, chain[chain.length - 1])) return false;
  let k = chain.length - 2, n = el.parentNode;
  while (k >= 0 && n && n !== root) { if (matchC(n, chain[k])) k--; n = n.parentNode }
  if (k >= 0 && root && root.nodeType === 1 && n === root && matchC(root, chain[k])) k--;
  return k < 0;
}
function matches(el, s) { return compile(s).some(ch => matchChain(el, ch, null)) }
function qsa(root, s, first) {
  const chains = compile(s), out = [];
  const walk = n => { for (const c of n.childNodes) { if (c.nodeType !== 1) continue; if (chains.some(ch => matchChain(c, ch, root))) { out.push(c); if (first) return true } if (c.childNodes && walk(c)) return true } return false };
  walk(root); return out;
}

/* document + window */
const DOCEL = new El('html'), BODY = new El('body'); DOCEL.appendChild(BODY);
DOCEL.requestFullscreen = () => Promise.resolve();
const DLS = {};
const fontsReady = [];
const document = {
  nodeType: 9, documentElement: DOCEL, body: BODY, head: new El('head'), readyState: 'complete', hidden: false, visibilityState: 'visible',
  fullscreenEnabled: false, fullscreenElement: null, exitFullscreen: () => Promise.resolve(),
  get activeElement() { return FOCUS || BODY },
  getElementById: id => { const e = BYID.get(String(id)); return e && e.isConnected ? e : (e || null) },
  querySelector: s => qsa(DOCEL, s, true)[0] || null,
  querySelectorAll: s => qsa(DOCEL, s, false),
  createElement: makeEl,
  createTextNode: t => new TextNode(t),
  createDocumentFragment: () => new El('fragment'),
  addEventListener: (t, f) => { (DLS[t] = DLS[t] || []).push(f) },
  removeEventListener: (t, f) => { if (DLS[t]) DLS[t] = DLS[t].filter(x => x !== f) },
  fonts: { ready: Promise.all(fontsReady), add() { }, load: () => Promise.resolve([]), check: () => true },
  hasFocus: () => true,
  set title(v) { }, get title() { return 'AZALAH' },
};
const WLS = {};
const LAUNCHER_API = { quit() { hhRestart('quit') }, toggleFullscreen: null };
function fire(type, ev) {
  ev = ev || mkEvent(type);
  (WLS[type] || []).slice().forEach(f => { try { f(ev) } catch (e) { console.error(e) } });
  if (type === 'keydown' || type === 'keyup') (DLS[type] || []).slice().forEach(f => { try { f(ev) } catch (e) { console.error(e) } });
}
function hhRestart(next) { try { localStorage.setItem('hh-next', next || 'title') } catch (e) { } setTimeout(() => globalThis.close(), 80) }
const location = { hash: '', search: '', pathname: '/gallery.html', get href() { return 'file:///handheld/gallery.html' + this.hash }, set href(v) { hhRestart('title') }, reload() { hhRestart('title') }, replace(v) { hhRestart('title') }, assign(v) { hhRestart('title') } };
const history = { replaceState() { }, pushState() { }, back() { } };

/* HTML Audio on top of Web Audio: decodes files once, plays through one shared context */
let SHARED_AC = null;
function sharedAC() { if (!SHARED_AC) SHARED_AC = new HOST.AC(); return SHARED_AC }
const AUDIO_CACHE = new Map();
function loadBuffer(src) {
  if (!AUDIO_CACHE.has(src)) AUDIO_CACHE.set(src, fetch(src).then(r => { if (!r.ok) throw new Error('missing ' + src); return r.arrayBuffer() }).then(b => sharedAC().decodeAudioData(b)).catch(e => { console.log('audio unavailable', src, String(e)); return null }));
  return AUDIO_CACHE.get(src);
}
class HAudio {
  constructor(src) { this._ls = {}; this._vol = 1; this.loop = false; this.paused = true; this._t = 0; this._start = 0; this.preload = 'auto'; this.buf = null; this.node = null; this.gain = null; this.ended = false; if (src) this.src = src }
  set src(v) { this._src = String(v); loadBuffer(this._src).then(b => { this.buf = b; if (b) { this.duration = b.duration; this._emit('canplaythrough'); this._emit('loadeddata'); if (this._want) this.play() } else this._emit('error') }) }
  get src() { return this._src }
  get volume() { return this._vol }
  set volume(v) { this._vol = Math.max(0, Math.min(1, v)); if (this.gain) this.gain.gain.value = this._vol }
  get currentTime() { return this.paused || !this.node ? this._t : (sharedAC().currentTime - this._start) % (this.loop && this.buf ? this.buf.duration : Infinity) }
  set currentTime(v) { this._t = v; if (!this.paused) { this._stopNode(); this._go() } }
  addEventListener(t, f) { (this._ls[t] = this._ls[t] || []).push(f) }
  removeEventListener(t, f) { if (this._ls[t]) this._ls[t] = this._ls[t].filter(x => x !== f) }
  _emit(t) { (this._ls[t] || []).slice().forEach(f => f(mkEvent(t))); const h = this['on' + t]; if (typeof h === 'function') h(mkEvent(t)) }
  _go() {
    const ac = sharedAC(); const n = ac.createBufferSource(); n.buffer = this.buf; n.loop = this.loop;
    const g = ac.createGain(); g.gain.value = this._vol; n.connect(g); g.connect(ac.destination);
    const off = Math.min(this._t || 0, this.buf.duration - .01); n.start(0, Math.max(0, off)); this._start = ac.currentTime - off;
    n.onended = () => { if (this.node !== n) return; this.node = null; if (!this.loop) { this.paused = true; this.ended = true; this._t = 0; this._emit('ended') } };
    this.node = n; this.gain = g;
  }
  _stopNode() { if (this.node) { const n = this.node; this.node = null; try { n.stop() } catch (e) { } } }
  play() { this._want = true; if (!this.buf) return Promise.resolve(); if (!this.paused) return Promise.resolve(); this.paused = false; this.ended = false; this._go(); this._emit('play'); return Promise.resolve() }
  pause() { this._want = false; if (this.paused) return; this._t = this.currentTime; this.paused = true; this._stopNode(); this._emit('pause') }
  load() { }
  canPlayType() { return 'probably' }
}
class AudioCtxShared {
  constructor() { return sharedAC() }
}

const window = new Proxy(globalThis, {
  get(t, k) {
    switch (k) {
      case 'document': return document;
      case 'location': return location;
      case 'history': return history;
      case 'innerWidth': return SW;
      case 'innerHeight': return SH;
      case 'devicePixelRatio': return 1;
      case 'azalahHandheld': return true;
      case 'azalahLauncher': return LAUNCHER_API;
      case 'navigator': return navigator;
      case 'Audio': return HAudio;
      case 'AudioContext': case 'webkitAudioContext': return AudioCtxShared;
      case 'addEventListener': return (ty, f) => { (WLS[ty] = WLS[ty] || []).push(f) };
      case 'removeEventListener': return (ty, f) => { if (WLS[ty]) WLS[ty] = WLS[ty].filter(x => x !== f) };
      case 'matchMedia': return () => ({ matches: false, addEventListener() { }, addListener() { } });
      case 'open': return () => null;
      case 'scrollTo': return () => { };
      case 'getComputedStyle': return () => ({ getPropertyValue: () => '' });
    }
    const v = t[k]; return typeof v === 'function' && !/^[A-Z]/.test(String(k)) ? v.bind(t) : v;
  },
  set(t, k, v) { t[k] = v; return true },
});

/* key events from the host keyboard (useful on a desktop test run) */
HOST.addEL('keydown', e => fire('keydown', mkEvent('keydown', { key: e.key, code: hostCode(e), repeat: e.repeat, shiftKey: e.shiftKey, ctrlKey: e.ctrlKey, altKey: e.altKey, target: FOCUS || BODY })));
HOST.addEL('keyup', e => fire('keyup', mkEvent('keyup', { key: e.key, code: hostCode(e), target: FOCUS || BODY })));
function hostCode(e) {
  const k = e.key || '';
  const m = { ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', Enter: 'Enter', Escape: 'Escape', ' ': 'Space', Backspace: 'Backspace', Tab: 'Tab' }[k];
  if (m) return m; if (/^[a-z]$/i.test(k)) return 'Key' + k.toUpperCase(); if (/^[0-9]$/.test(k)) return 'Digit' + k; return k;
}

/* one shared animation frame: every callback the game queued runs, then the overlay paints */
const PROF = { g: 0, u: 0, n: 0, on: false };
/* frame rate: 'auto' drops to 30 when frames take too long, and climbs back when there's room */
const FPS = { mode: 'auto', cur: 60, acc: 0, n: 0 };
function fpsApply(n) { FPS.cur = n; try { if (globalThis.__hhSetFps) globalThis.__hhSetFps(n) } catch (e) { } }
function fpsSet(mode) { FPS.mode = mode; FPS.acc = FPS.n = 0; fpsApply(mode === 'auto' ? 60 : +mode) }
function fpsAuto(ms) {
  if (FPS.mode !== 'auto') return; FPS.acc += ms; FPS.n++;
  if (FPS.n < 90) return; const avg = FPS.acc / FPS.n; FPS.acc = FPS.n = 0;
  if (FPS.cur === 60 && avg > 12) fpsApply(30); else if (FPS.cur === 30 && avg < 6) fpsApply(60);
}
let RAFQ = [], RAFID = 1, AFTER = [], BEFORE = [];
function requestAnimationFrame(cb) { const id = RAFID++; RAFQ.push({ id, cb }); return id }
function cancelAnimationFrame(id) { RAFQ = RAFQ.filter(q => q.id !== id) }
function frame(t) {
  for (const f of BEFORE) { try { f(t) } catch (e) { console.error('input error', e && e.stack || e) } }
  const q = RAFQ; RAFQ = [];
  const t0 = performance.now();
  for (const { cb } of q) { try { cb(t) } catch (e) { console.error('frame error', e && e.stack || e) } }
  const t1 = performance.now();
  for (const f of AFTER) { try { f(t) } catch (e) { console.error('overlay error', e && e.stack || e) } }
  const t2 = performance.now(); PROF.g += t1 - t0; PROF.u += t2 - t1; PROF.n++;
  fpsAuto(t2 - t0);
  if (PROF.on && PROF.n >= 120) { console.log('PROF game ' + (PROF.g / PROF.n).toFixed(2) + 'ms ui ' + (PROF.u / PROF.n).toFixed(2) + 'ms'); PROF.g = PROF.u = PROF.n = 0 }
  HOST.raf(frame);
}

/* fonts the gallery's CSS used to load */
function loadFonts() {
  const list = [['VT323', 'url(assets/vt323.ttf)'], ['MCPixel', 'url(assets/minecraft.ttf)'], ['Minecraft', 'url(assets/minecraft.ttf)']];
  return Promise.all(list.map(([n, u]) => new HOST.FontFace(n, u).load().catch(() => null)));
}
