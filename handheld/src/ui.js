/* Handheld UI: paints the gallery's interface onto the 640x480 screen and owns the controller.
   The game still runs its own logic; this file decides how every panel looks on the R36S. */
const HH = { swapAB: false, title: true, osk: null, scroll: {}, t0: 0, quitting: false, started: false };
const C = {
  night: '#0d0b1a', ink: '#120f22', panel: '#17142b', panel2: '#201b3a', edge: '#3d3468', edge2: '#5a4c99',
  gold: '#ffcf5a', amber: '#f59f3a', cream: '#f4ecd8', dim: '#a49dc8', mute: '#6f6896', good: '#7be08a', bad: '#ff7a86', cyan: '#7fd8ff',
};
const F = { h1: '24px MCPixel', h2: '16px MCPixel', h3: '12px MCPixel', small: '10px MCPixel', body: '22px VT323', bodyS: '19px VT323', big: '40px MCPixel' };
const G2 = SCREEN.getContext('2d');
const $ = id => document.getElementById(id);
const vis = e => { let n = e; while (n) { if (n.nodeType === 1 && n.hidden) return false; if (n === DOCEL) return true; n = n.parentNode } return false };
Object.defineProperty(El.prototype, 'offsetParent', { get() { return vis(this) ? BODY : null } });

/* ---------- drawing helpers ---------- */
function rr(g, x, y, w, h, fill) { g.fillStyle = fill; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)) }
function panel(g, x, y, w, h, o) {
  o = o || {};
  rr(g, x - 2, y - 2, w + 4, h + 4, '#000');
  rr(g, x, y, w, h, o.edge || C.edge);
  rr(g, x + 2, y + 2, w - 4, h - 4, o.fill || C.panel);
  rr(g, x + 2, y + 2, w - 4, 2, o.hi || 'rgba(255,255,255,.08)');
  if (o.notch !== false) { rr(g, x, y, 4, 4, '#000'); rr(g, x + w - 4, y, 4, 4, '#000'); rr(g, x, y + h - 4, 4, 4, '#000'); rr(g, x + w - 4, y + h - 4, 4, 4, '#000') }
}
function text(g, s, x, y, o) {
  o = o || {}; g.font = o.font || F.body; g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
  if (o.shadow !== false) { g.fillStyle = 'rgba(0,0,0,.85)'; g.fillText(s, x + 2, y + 2) }
  g.fillStyle = o.color || C.cream; g.fillText(s, x, y);
}
function wrap(g, s, w, font) {
  g.font = font || F.body; const out = [];
  String(s).split('\n').forEach(par => {
    const words = par.split(/(\s+)/); let line = '';
    for (const wd of words) {
      const t = line + wd;
      if (g.measureText(t).width > w && line.trim()) { out.push(line.trimEnd()); line = wd.trimStart() }
      else line = t;
      while (g.measureText(line).width > w && line.length > 1) { let k = line.length; while (k > 1 && g.measureText(line.slice(0, k)).width > w) k--; out.push(line.slice(0, k)); line = line.slice(k) }
    }
    out.push(line.trimEnd());
  });
  return out;
}
function glyph(g, x, y, label) {
  const lbl = HH.swapAB ? ({ A: 'B', B: 'A' }[label] || label) : label;
  const wide = lbl.length > 1, w = wide ? 14 + lbl.length * 8 : 20;
  rr(g, x, y - 15, w, 20, '#000'); rr(g, x + 2, y - 13, w - 4, 16, label === 'A' ? '#3f9a5a' : label === 'B' ? '#b44a52' : label === 'X' ? '#3f6fb4' : label === 'Y' ? '#b4953f' : '#4b4570');
  text(g, lbl, x + w / 2, y, { font: F.small, align: 'center', shadow: false, color: '#fff' });
  return w;
}
function hints(g, list, x, y, align) {
  g.font = F.bodyS; let total = 0; const parts = list.map(([k, t]) => { const w = (k.length > 1 ? 14 + k.length * 8 : 20) + 6 + g.measureText(t).width + 16; total += w; return w });
  let cx = align === 'right' ? x - total : align === 'center' ? x - total / 2 : x;
  list.forEach(([k, t], i) => { const gw = glyph(g, cx, y, k); text(g, t, cx + gw + 6, y + 1, { font: F.bodyS, color: C.dim, shadow: false }); cx += parts[i] });
}
function drawImg(g, im, x, y, w, h) { try { if (im) g.drawImage(im, x, y, w, h) } catch (e) { } }
function fitImg(src) { const im = src && (src.img || src); if (!im) return null; const w = im.width || 0, h = im.height || 0; return w && h ? { im, w, h } : null }

/* ---------- generic flow layout for menu bodies ---------- */
const INLINE = new Set(['B', 'SPAN', 'I', 'EM', 'STRONG', 'KBD', 'SMALL', 'A', 'TD', 'TH']);
function isRow(e) { const k = e.children; return k.length > 1 && k.every(c => INLINE.has(c.tagName)) && !k.some(c => c.tagName === 'A') }
function layout(root, w) {
  const items = [];
  const push = it => items.push(it);
  const walk = (e, depth) => {
    for (const n of e.childNodes) {
      if (n.nodeType === 3) { const t = n.data.trim(); if (t) push(mkPara(t, w, C.cream, F.body, 'left')); continue }
      if (n.hidden) continue;
      const tag = n.tagName, cl = n.classList;
      if (tag === 'BUTTON' || (tag === 'A' && n.href !== undefined) || tag === 'INPUT') { push(mkBtn(n, w)); continue }
      if (tag === 'CANVAS' || tag === 'IMG') { push(mkPic(n, w)); continue }
      if (tag === 'H2' || tag === 'H3' || cl.contains('grp')) { push({ h: 10 }); push(mkPara(n.textContent.trim(), w, C.gold, F.h3, 'left', 6)); continue }
      if (cl.contains('pm-bar')) { push(mkBar(n, w)); continue }
      if (cl.contains('rl-name')) { push(mkPara(n.textContent, w, C.gold, F.h1, 'center', 10)); continue }
      if (cl.contains('pf-rank')) { push(mkRank(n, w)); continue }
      if (cl.contains('tags')) { push(mkPara(n.children.map(c => '#' + c.textContent.replace(/\s+/g, '')).join('  '), w, C.cyan, F.bodyS, 'left')); continue }
      if (tag === 'TABLE') { n.children.forEach((tr, i) => push(mkRow(tr, w, i === 0))); continue }
      if (tag === 'TR' || isRow(n)) { push(mkRow(n, w)); continue }
      if (tag === 'P' || (n.children.length === 0)) {
        const t = n.textContent.trim(); if (!t) continue;
        const note = cl.contains('pm-note'), err = cl.contains('name-err'), bad = err && cl.contains('bad');
        if (err && !bad) continue;
        push(mkPara(t, w, bad ? C.bad : cl.contains('feat') ? C.gold : note ? C.dim : C.cream, note ? F.bodyS : F.body, note ? 'center' : 'left'));
        continue;
      }
      walk(n, depth + 1);
    }
  };
  walk(root, 0);
  return items;
}
function mkPara(t, w, color, font, align, pad) {
  const lines = wrap(G2, t, w - 8, font), lh = /MCPixel/.test(font) ? parseInt(font) + 8 : parseInt(font) - 2;
  return { h: lines.length * lh + (pad || 4), draw(g, x, y) { lines.forEach((l, i) => text(g, l, align === 'center' ? x + w / 2 : x + 4, y + lh * (i + 1) - 4, { font, color, align })) } };
}
function mkBtn(el, w) {
  const step = el.classList.contains('step'), inp = el.tagName === 'INPUT';
  return {
    h: 36, el, focusable: true, draw(g, x, y, on) {
      const dis = el.disabled, warn = el.classList.contains('warn');
      if (on) { rr(g, x, y, w, 32, C.gold); rr(g, x, y + 30, w, 2, C.amber) } else rr(g, x, y, w, 32, inp ? C.ink : C.panel2);
      if (inp) { rr(g, x, y, w, 2, C.edge2); rr(g, x, y + 30, w, 2, C.edge2) }
      const col = on ? C.ink : dis ? C.mute : warn ? C.bad : C.cream;
      if (inp) {
        const v = el.value || '', ph = !v;
        text(g, ph ? 'Press A to type your first name' : v, x + 14, y + 23, { color: on ? C.ink : ph ? C.mute : C.cream, shadow: !on });
        if (on && (Math.floor(performance.now() / 400) % 2)) rr(g, x + 16 + (ph ? 0 : G2.measureText(v).width), y + 8, 2, 18, C.ink);
        return;
      }
      if (on) text(g, '▶', x + 8, y + 23, { color: C.ink, shadow: false });
      if (step || el.children.length > 1) {
        const k = el.children; text(g, k[0].textContent.trim(), x + 28, y + 23, { color: col, shadow: !on });
        const r = k.slice(1).map(c => c.textContent.trim()).filter(Boolean).join('  ');
        text(g, step && !/[◀▶]/.test(r) ? '◀ ' + r + ' ▶' : r, x + w - 12, y + 23, { color: on ? C.ink : C.dim, align: 'right', shadow: !on, font: step ? F.body : F.bodyS });
      } else {
        let t = el.textContent.trim().replace(/\s+/g, ' ');
        G2.font = F.body; while (G2.measureText(t).width > w - 44 && t.length > 4) t = t.slice(0, -2) + '…';
        text(g, t, x + 28, y + 23, { color: col, shadow: !on });
      }
    }
  };
}
function mkRow(n, w, head) {
  const k = n.children.map(c => c.textContent.trim());
  const me = n.classList.contains('me'), got = n.classList.contains('got'), lb = n.classList.contains('lb-row');
  const ach = n.classList.contains('ach'), ppl = n.classList.contains('ppl');
  const font = head ? F.small : F.bodyS;
  const two = (ach || ppl) && k.length >= 2;
  return {
    h: two && ach ? 44 : 26, draw(g, x, y) {
      if (me) rr(g, x, y, w, 24, 'rgba(255,207,90,.18)');
      rr(g, x, y + 24, w, 1, 'rgba(255,255,255,.06)');
      const col = head ? C.gold : (ach || ppl) && !got ? C.mute : C.cream;
      if (ach) {
        text(g, got ? '★' : '·', x + 10, y + 19, { color: got ? C.gold : C.mute });
        text(g, k[1], x + 30, y + 19, { color: col, font: F.body });
        text(g, k[2] || '', x + 30, y + 39, { color: C.dim, font: F.bodyS });
        return;
      }
      if (lb) {
        text(g, k[0], x + 8, y + 19, { color: C.gold, font });
        text(g, k[1], x + 40, y + 19, { color: me ? C.gold : C.cream, font: F.body });
        text(g, k[2], x + w * .52, y + 19, { color: C.dim, font });
        text(g, k[3], x + w - 8, y + 19, { color: C.cream, font, align: 'right' });
        return;
      }
      if (k.length === 2) { text(g, k[0], x + 8, y + 19, { color: col, font: ppl ? F.body : font }); text(g, k[1], x + w - 8, y + 19, { color: ppl ? (got ? C.dim : C.mute) : C.gold, font, align: 'right' }); return }
      const cw = w / k.length; k.forEach((s, i) => text(g, s, x + 8 + i * cw, y + 19, { color: i ? C.dim : col, font }));
    }
  };
}
function mkPic(n, w) {
  const f = fitImg(n.tagName === 'IMG' ? n : n), mw = n.classList.contains('me-cv') ? 140 : w;
  const iw = f ? Math.min(mw, f.w * (f.w < 120 ? 4 : 1)) : mw, ih = f ? iw * f.h / f.w : 0;
  const h = Math.min(260, ih); const sw = f ? h * f.w / f.h : 0;
  return { h: h + 8, draw(g, x, y) { const ff = fitImg(n); if (!ff) return; g.imageSmoothingEnabled = n.tagName === 'IMG'; drawImg(g, ff.im, x + (w - sw) / 2, y, sw, h); g.imageSmoothingEnabled = false } };
}
function mkBar(n, w) {
  const pc = parseFloat((n.firstElementChild && n.firstElementChild.style.width) || '0') / 100;
  return { h: 22, draw(g, x, y) { rr(g, x + 4, y + 4, w - 8, 12, '#000'); rr(g, x + 6, y + 6, (w - 12) * pc, 8, C.gold) } };
}
function mkRank(n, w) {
  const k = n.children.map(c => c.textContent);
  return { h: 72, draw(g, x, y) { text(g, k[0], x + w / 2, y + 48, { font: '44px MCPixel', color: C.gold, align: 'center' }); text(g, k[1] || '', x + w / 2, y + 68, { font: F.bodyS, color: C.dim, align: 'center' }) } };
}

/* scrollable list of items inside a box, keeping the focused button on screen */
function drawFlow(g, key, items, x, y, w, h) {
  let total = 0; const pos = items.map(it => { const p = total; total += it.h; return p });
  const st = HH.scroll[key] || (HH.scroll[key] = { y: 0, t: 0, lastF: null });
  const fi = items.findIndex(it => it.focusable && it.el === FOCUS);
  if (fi >= 0 && FOCUS !== st.lastF) { const top = pos[fi], bot = top + items[fi].h; if (top - 40 < st.t) st.t = Math.max(0, top - 40); if (bot + 40 > st.t + h) st.t = bot + 40 - h; st.lastF = FOCUS }
  st.t = Math.max(0, Math.min(st.t, Math.max(0, total - h)));
  st.y += (st.t - st.y) * .35; if (Math.abs(st.t - st.y) < .5) st.y = st.t;
  g.save(); g.beginPath(); g.rect(x - 2, y, w + 4, h); g.clip();
  items.forEach((it, i) => { const yy = y + pos[i] - st.y; if (yy + it.h < y || yy > y + h) return; if (it.draw) it.draw(g, x, yy, it.focusable && it.el === FOCUS) });
  g.restore();
  if (total > h) {
    const bh = Math.max(24, h * h / total), by = y + (h - bh) * (st.y / (total - h));
    rr(g, x + w + 6, y, 4, h, 'rgba(255,255,255,.08)'); rr(g, x + w + 6, by, 4, bh, C.edge2);
    if (st.y > 2) text(g, '▲', x + w / 2, y + 12, { font: F.small, color: C.dim, align: 'center' });
    if (st.y < total - h - 2) text(g, '▼', x + w / 2, y + h - 2, { font: F.small, color: C.dim, align: 'center' });
  }
  HH.flow = { key, total, h, n: items.filter(i => i.focusable).length, st, frame: HH.frameN };
  return { total, st };
}
function modal(g, key, title, body, opt) {
  opt = opt || {};
  const w = opt.w || 520, x = (SW - w) / 2, items = layout(body, w - 48);
  let total = items.reduce((s, it) => s + it.h, 0);
  const maxH = SH - 120, hh = Math.min(maxH, total + 8), H = hh + 104, y = Math.max(16, (SH - H) / 2 - 6);
  rr(g, 0, 0, SW, SH, 'rgba(6,5,14,.72)');
  panel(g, x, y, w, H);
  rr(g, x + 2, y + 2, w - 4, 44, C.panel2); rr(g, x + 2, y + 46, w - 4, 2, C.edge);
  text(g, title, x + w / 2, y + 32, { font: F.h2, color: C.gold, align: 'center' });
  const r = drawFlow(g, key, items, x + 24, y + 60, w - 48, hh);
  rr(g, x + 2, y + H - 38, w - 4, 2, C.edge);
  hints(g, opt.hints || [['A', 'Select'], ['B', 'Back']], x + w / 2, y + H - 12, 'center');
  return r;
}

/* ---------- the HUD and the small world-space bits ---------- */
const HUDC = { key: '', cv: null };
function drawHUD(g) {
  const hud = $('hud'); if (!hud || hud.hidden) return;
  const ob = $('objective'), bf = $('buff');
  const key = [$('fname').textContent, $('clock').textContent, $('visited').textContent, ob && !ob.hidden ? ob.textContent : '', bf && !bf.hidden ? bf.textContent : '', HH.swapAB].join('|');
  if (key !== HUDC.key) { HUDC.key = key; if (!HUDC.cv) { HUDC.cv = HOST.doc.createElement('canvas'); HUDC.cv.width = SW; HUDC.cv.height = 140 } const c = HUDC.cv.getContext('2d'); c.clearRect(0, 0, SW, 140); hudLayer(c) }
  g.drawImage(HUDC.cv, 0, 0);
}
function hudLayer(g) {
  const name = $('fname').textContent, clock = $('clock').textContent, vis2 = $('visited').textContent, obj = $('objective');
  const lines = [[clock, C.dim], [vis2, C.cream]];
  if (obj && !obj.hidden && obj.textContent.trim()) lines.push([obj.textContent.replace(/^▸\s*/, '▸ '), C.gold]);
  g.font = F.h3; let w = g.measureText(name).width + 24; g.font = F.bodyS; lines.forEach(([t]) => w = Math.max(w, g.measureText(t).width + 24));
  w = Math.min(w, 330); const h = 30 + lines.length * 18;
  rr(g, 8, 8, w, h, 'rgba(10,9,22,.78)'); rr(g, 8, 8, 3, h, C.gold);
  text(g, name, 20, 28, { font: F.h3, color: C.cream });
  lines.forEach(([t, col], i) => { let s = t; g.font = F.bodyS; while (g.measureText(s).width > w - 22 && s.length > 4) s = s.slice(0, -2) + '…'; text(g, s, 20, 46 + i * 18, { font: F.bodyS, color: col }) });
  const buff = $('buff'); if (buff && !buff.hidden) text(g, buff.textContent, 20, h + 26, { font: F.bodyS, color: C.amber });
  rr(g, SW - 214, 8, 206, 28, 'rgba(10,9,22,.7)');
  hints(g, [['START', 'Menu'], ['Y', 'Exhibits']], SW - 14, 28, 'right');
}
function drawPrompt(g) {
  const p = $('prompt'); if (!p || p.hidden) return;
  let key = '', label = '';
  p.childNodes.forEach(n => { if (n.nodeType === 1 && n.tagName === 'KBD') key = key || n.textContent; else label += n.textContent });
  label = label.trim(); if (!label) return;
  g.font = F.body; const kw = key ? 26 : 0, w = g.measureText(label).width + kw + 28, x = (SW - w) / 2, y = SH - 62;
  panel(g, x, y, w, 34, { fill: 'rgba(16,13,34,.92)', notch: false });
  let cx = x + 12; if (key) { cx += glyph(g, cx, y + 25, keyLabel(key)) + 8 }
  text(g, label, cx, y + 25, { color: C.cream });
}
function keyLabel(k) { k = String(k).trim(); if (/^[◀▶←→]/.test(k)) return '◀▶'; if (/^(E|Enter|A)$/i.test(k)) return 'A'; if (/^(Esc|B)$/i.test(k)) return 'B'; if (/^X|P$/i.test(k)) return 'X'; return k.length > 3 ? 'A' : k.toUpperCase() }
function drawSubtitle(g) {
  const s = $('subtitle'); if (!s || s.hidden) return;
  const name = $('subName').textContent, t = $('subText').textContent; const lines = wrap(g, t, 560, F.bodyS);
  const h = 28 + lines.length * 18, y = SH - 110 - h;
  rr(g, 30, y, SW - 60, h, 'rgba(8,7,18,.8)');
  text(g, name, 44, y + 20, { font: F.small, color: C.gold }); lines.forEach((l, i) => text(g, l, 44, y + 40 + i * 18, { font: F.bodyS }));
}
const TOASTV = { t: 0, on: false, title: '', sub: '' };
function drawToast(g, dt) {
  const t = $('toast'); const on = t && !t.hidden && !t.classList.contains('out');
  if (on) { TOASTV.title = $('toastT').textContent; TOASTV.sub = $('toastS').textContent; TOASTV.ach = t.classList.contains('ach') }
  TOASTV.t += ((on ? 1 : 0) - TOASTV.t) * Math.min(1, dt * 10); if (TOASTV.t < .02) return;
  const w = 300, lines = wrap(g, TOASTV.sub, w - 60, F.bodyS), h = 34 + lines.length * 18, x = SW - (w + 12) * TOASTV.t, y = 64;
  panel(g, x, y, w, h, { fill: C.panel, edge: TOASTV.ach ? C.gold : C.edge2 });
  text(g, TOASTV.ach ? '★' : '!', x + 22, y + 30, { font: F.h2, color: C.gold, align: 'center' });
  text(g, TOASTV.title, x + 44, y + 22, { font: F.small, color: C.gold });
  lines.forEach((l, i) => text(g, l, x + 44, y + 42 + i * 18, { font: F.bodyS }));
}
function drawSmallNotes(g) {
  const r = $('remember'); if (r && !r.hidden) { g.font = F.bodyS; const w = g.measureText(r.textContent).width + 24; rr(g, 8, 132, w, 26, 'rgba(10,9,22,.86)'); rr(g, 8, 132, 3, 26, C.cyan); text(g, r.textContent, 18, 151, { font: F.bodyS, color: C.cyan }) }
  const s = $('saveInd'); if (s && !s.hidden) { const a = (performance.now() / 120) % 8; rr(g, SW - 92, SH - 34, 84, 24, 'rgba(10,9,22,.8)'); rr(g, SW - 84 + (a < 4 ? 0 : 2), SH - 28, 10, 12, C.gold); text(g, 'Saved', SW - 66, SH - 16, { font: F.bodyS, color: C.cream }) }
  const h = $('hint'); if (h && !h.hidden && !anyModal() && parseFloat(h.style.opacity === undefined ? 1 : h.style.opacity) > 0) { const t = 'D-pad to walk · A to interact · START for the menu'; g.font = F.bodyS; const w = g.measureText(t).width + 30; rr(g, (SW - w) / 2, SH - 34, w, 26, 'rgba(10,9,22,.75)'); text(g, t, SW / 2, SH - 15, { font: F.bodyS, color: C.dim, align: 'center' }) }
}
function drawNowPlaying(g) {
  const n = $('nowPlaying'); if (!n || n.hidden) return;
  const house = n.classList.contains('house');
  const t = $('npT').textContent, b = $('npB').textContent, k = $('npN').textContent;
  const w = 300, x = SW - w - 10, y = 44, h = 62;
  panel(g, x, y, w, h, { edge: '#5b3fd6', fill: 'rgba(20,14,44,.94)', notch: false });
  text(g, '♪ Now playing ' + k, x + w / 2, y + 18, { font: F.bodyS, color: '#b9a8ff', align: 'center' });
  let tt = t; g.font = F.h3; while (g.measureText(tt).width > w - 30 && tt.length > 4) tt = tt.slice(0, -2) + '…';
  text(g, tt, x + w / 2, y + 38, { font: F.h3, color: C.gold, align: 'center' });
  let bb = b; g.font = F.bodyS; while (g.measureText(bb).width > w - 20 && bb.length > 4) bb = bb.slice(0, -2) + '…';
  text(g, bb, x + w / 2, y + 56, { font: F.bodyS, color: C.dim, align: 'center' });
  if (!house) hints(g, [['L1', 'Prev'], ['R1', 'Next'], ['X', 'Perform'], ['B', 'Stand']], SW - 10, y + h + 24, 'right');
}

/* ---------- dialogue ---------- */
function drawDialog(g) {
  const d = $('dialog'); if (!d || d.hidden) return;
  const x = 16, w = SW - 32, name = $('dname').textContent, t = $('dtext').textContent, ch = $('choices').children;
  const port = $('portrait'), hasP = port && !port.hidden, tx = x + (hasP ? 108 : 20), tw = w - (tx - x) - 20;
  const lines = wrap(g, t, tw, F.body);
  const chH = ch.length * 30, h = Math.max(hasP ? 112 : 84, 40 + Math.min(lines.length, 7) * 22 + (ch.length ? chH + 12 : 0) + 14), y = SH - h - 12;
  panel(g, x, y, w, h, { fill: 'rgba(18,15,36,.96)' });
  if (hasP) { rr(g, x + 14, y + 14, 80, 80, '#000'); g.imageSmoothingEnabled = false; drawImg(g, port, x + 16, y + 16, 76, 76); rr(g, x + 14, y + 94, 80, 2, C.edge) }
  const nw = (g.font = F.small, g.measureText(name).width + 20); rr(g, tx - 6, y - 12, nw, 22, C.gold); text(g, name, tx + 4, y + 4, { font: F.small, color: C.ink, shadow: false });
  const shown = lines.slice(Math.max(0, lines.length - 7));
  shown.forEach((l, i) => text(g, l, tx, y + 36 + i * 22, { font: F.body }));
  const sel = [...ch].findIndex(c => c.classList.contains('sel') || c === FOCUS);
  let cy = y + 36 + shown.length * 22 + 6;
  [...ch].forEach((c, i) => {
    const on = i === Math.max(0, sel);
    if (on) rr(g, tx - 6, cy - 2, tw + 12, 28, C.gold);
    text(g, (on ? '▶ ' : '   ') + c.textContent.trim(), tx + 4, cy + 19, { color: on ? C.ink : C.cream, shadow: !on });
    cy += 30;
  });
  const typing = !ch.length;
  if (typing || !ch.length) { if (Math.floor(performance.now() / 350) % 2) text(g, '▼', x + w - 22, y + h - 12, { font: F.small, color: C.gold }) }
  else hints(g, [['A', 'Choose'], ['B', 'Leave']], x + w - 12, y + h - 10, 'right');
}

/* ---------- full-screen panels ---------- */
function drawCard(g) {
  const cw = $('cardWrap'); if (!cw || cw.hidden) return;
  const title = $('cTitle').textContent, meta = $('cMeta').textContent, body = $('cBody');
  const x = 20, y = 16, w = SW - 40, h = SH - 32;
  rr(g, 0, 0, SW, SH, 'rgba(6,5,14,.8)'); panel(g, x, y, w, h);
  rr(g, x + 2, y + 2, w - 4, 58, C.panel2); rr(g, x + 2, y + 60, w - 4, 2, C.edge);
  let tt = title; g.font = F.h2; while (g.measureText(tt).width > w - 40 && tt.length > 4) tt = tt.slice(0, -2) + '…';
  text(g, tt, x + 20, y + 30, { font: F.h2, color: C.gold }); text(g, meta, x + 20, y + 52, { font: F.bodyS, color: C.dim });
  const items = layout(body, w - 56);
  const btns = items.filter(i => i.focusable); const text2 = items.filter(i => !i.focusable);
  const bh = btns.length ? 44 : 0;
  const r = drawFlow(g, 'card', text2, x + 24, y + 72, w - 56, h - 72 - 44 - bh);
  HH.cardScroll = r;
  if (btns.length) {
    let bx = x + 20; const by = y + h - 44 - bh + 4; const bw = Math.min(260, (w - 40 - (btns.length - 1) * 10) / btns.length);
    btns.forEach(b => { g.save(); g.translate(bx, by); const it = mkBtn(b.el, bw); it.draw(g, 0, 0, b.el === FOCUS); g.restore(); bx += bw + 10 });
  }
  rr(g, x + 2, y + h - 40, w - 4, 2, C.edge);
  hints(g, [['▲▼', 'Scroll'], ['◀▶', 'Buttons'], ['A', 'Select'], ['B', 'Close']], x + w / 2, y + h - 14, 'center');
}
function drawList(g) {
  const lw = $('listWrap'); if (!lw || lw.hidden) return;
  const body = $('lBody'), x = 20, y = 16, w = SW - 40, h = SH - 32;
  rr(g, 0, 0, SW, SH, 'rgba(6,5,14,.8)'); panel(g, x, y, w, h);
  rr(g, x + 2, y + 2, w - 4, 44, C.panel2); rr(g, x + 2, y + 46, w - 4, 2, C.edge);
  text(g, 'Every exhibit', x + 20, y + 32, { font: F.h2, color: C.gold });
  const items = [];
  const walk = e => e.children.forEach(n => {
    if (n.classList.contains('grp')) { items.push({ h: 8 }); items.push(mkPara(n.textContent, w - 56, C.gold, F.h3, 'left', 4)) }
    else if (n.classList.contains('item')) {
      const k = n.children.map(c => c.textContent);
      items.push({ h: 34, el: n, focusable: true, draw(g2, xx, yy, on) { if (on) rr(g2, xx, yy, w - 56, 30, C.gold); text(g2, k[0], xx + 10, yy + 21, { color: on ? C.ink : C.cream, shadow: !on }); text(g2, k[2], xx + w - 66, yy + 21, { font: F.bodyS, color: on ? C.ink : /✓/.test(k[2]) ? C.good : C.mute, align: 'right', shadow: !on }) } })
    }
    else if (n.children.length) walk(n);
  });
  walk(body);
  drawFlow(g, 'list', items, x + 24, y + 56, w - 56, h - 56 - 44);
  rr(g, x + 2, y + h - 40, w - 4, 2, C.edge);
  hints(g, [['A', 'Open'], ['B', 'Close']], x + w / 2, y + h - 14, 'center');
}
function drawElevator(g) {
  const p = $('elevPanel'); if (!p || p.hidden) return;
  const nF = $('floors').children.length, w = 360, h = 150 + nF * 44, x = (SW - w) / 2, y = (SH - h) / 2;
  rr(g, 0, 0, SW, SH, 'rgba(6,5,14,.6)');
  panel(g, x, y, w, h, { fill: '#2b2b33', edge: '#8a8a96' });
  [[x + 10, y + 10], [x + w - 16, y + 10], [x + 10, y + h - 16], [x + w - 16, y + h - 16]].forEach(([a, b]) => { rr(g, a, b, 6, 6, '#55555f'); rr(g, a + 2, b + 2, 2, 2, '#aaa') });
  text(g, 'ELEVATOR', x + w / 2, y + 34, { font: F.h3, color: '#cfcfd8', align: 'center' });
  rr(g, x + 30, y + 46, w - 60, 56, '#0a0a0a'); rr(g, x + 32, y + 48, w - 64, 52, '#120808');
  text(g, ($('epArrow').textContent || '') + ' ' + $('epFloor').textContent, x + 54, y + 86, { font: '28px MCPixel', color: '#ff5a3a', shadow: false });
  text(g, $('epMsg').textContent, x + w - 44, y + 82, { font: F.bodyS, color: '#ff9a6a', align: 'right', shadow: false });
  const fl = $('floors').children; let cy = y + 116;
  [...fl].forEach(b => {
    const on = b === FOCUS, dis = b.disabled, here = b.classList.contains('here'), lit = b.classList.contains('lit') || b.classList.contains('next');
    rr(g, x + 30, cy, w - 60, 38, on ? C.gold : '#3a3a44'); rr(g, x + 40, cy + 7, 24, 24, lit ? '#ffcf5a' : here ? '#7be08a' : '#1a1a20');
    const k = b.children.map(c => c.textContent.trim()).filter(Boolean);
    text(g, k[0] || b.textContent.trim(), x + 52, cy + 26, { font: F.small, color: lit || here ? C.ink : '#ddd', align: 'center', shadow: false });
    text(g, k.slice(1).join(' ') || '', x + 76, cy + 26, { font: F.bodyS, color: on ? C.ink : dis ? '#777' : '#eee', shadow: !on });
    cy += 44;
  });
  hints(g, [['A', 'Go'], ['B', 'Step out']], x + w / 2, y + h - 12, 'center');
}
function drawAnnounce(g) {
  const a = $('announce'); if (!a || a.hidden) return;
  const t = $('annText').textContent, big = $('annText').classList.contains('big'), lines = wrap(g, t, 540, big ? F.h1 : F.h2);
  const h = 50 + lines.length * (big ? 34 : 26), y = 90;
  rr(g, 20, y, SW - 40, h, 'rgba(8,6,20,.88)'); rr(g, 20, y, SW - 40, 3, C.gold); rr(g, 20, y + h - 3, SW - 40, 3, C.gold);
  text(g, 'CELESTE · HOST', SW / 2, y + 22, { font: F.small, color: C.dim, align: 'center' });
  lines.forEach((l, i) => text(g, l, SW / 2, y + 52 + i * (big ? 34 : 26), { font: big ? F.h1 : F.h2, color: big ? C.gold : C.cream, align: 'center' }));
}
function drawLoading(g) {
  const l = $('loading'); if (!l || l.hidden) return;
  const lc = $('lcv'); g.imageSmoothingEnabled = false; rr(g, 0, 0, SW, SH, '#0b0e1a'); drawImg(g, lc, 0, 0, SW, SH);
  const w = 320, x = (SW - w) / 2, y = SH - 140;
  panel(g, x, y, w, 100, { fill: 'rgba(14,12,30,.92)' });
  text(g, $('lf').textContent, x + 20, y + 30, { font: F.small, color: C.dim });
  text(g, $('ln').textContent, x + 20, y + 54, { font: F.h2, color: C.gold });
  const bar = $('lbar'); const pc = bar ? (parseFloat(bar.style.width) || 0) / 100 : 0;
  if (!HH.lb || HH.lbEl !== bar.style.width) { HH.lbEl = bar.style.width; HH.lb = { from: HH.lbv || 0, to: pc, t: performance.now() } }
  HH.lbv = HH.lb.from + (HH.lb.to - HH.lb.from) * Math.min(1, (performance.now() - HH.lb.t) / 1300);
  rr(g, x + 20, y + 68, w - 40, 10, '#000'); rr(g, x + 22, y + 70, (w - 44) * HH.lbv, 6, C.gold);
  const tip = $('ltip'); if (tip) { const s = tip.querySelector('span'); if (s && s.textContent) { const ln = wrap(g, s.textContent, 560, F.bodyS); ln.slice(0, 3).forEach((t, i) => text(g, t, SW / 2, 40 + i * 20, { font: F.bodyS, color: C.dim, align: 'center' })) } }
}
const FADE = { v: 0 };
function drawFade(g, dt) {
  const f = $('fade'); const on = f && f.classList.contains('on');
  FADE.v += ((on ? 1 : 0) - FADE.v) * Math.min(1, dt / .12); if (FADE.v > .005) rr(g, 0, 0, SW, SH, 'rgba(0,0,0,' + FADE.v.toFixed(3) + ')');
}

/* ---------- on-screen keyboard for first names ---------- */
const OSK_ROWS = ['ABCDEFGHIJ', 'KLMNOPQRST', "UVWXYZ'-", ['⌫', 'Aa', 'Done']];
function oskOpen(inp) { HH.osk = { inp, r: 0, c: 0, low: !!inp.value }; }
function oskKey(k) {
  const o = HH.osk; const rows = OSK_ROWS.map(r => typeof r === 'string' ? [...r] : r);
  if (k === 'up') o.r = (o.r + rows.length - 1) % rows.length; else if (k === 'down') o.r = (o.r + 1) % rows.length;
  else if (k === 'left') o.c = (o.c + rows[o.r].length - 1) % rows[o.r].length; else if (k === 'right') o.c = (o.c + 1) % rows[o.r].length;
  o.c = Math.min(o.c, rows[o.r].length - 1);
  if (k === 'ok') {
    const key = rows[o.r][o.c], v = o.inp.value || '';
    if (key === '⌫') o.inp.value = v.slice(0, -1);
    else if (key === 'Aa') o.low = !o.low;
    else if (key === 'Done') { HH.osk = null; const go = o.inp.parentNode && o.inp.parentNode.querySelector('.mbtn'); if (go) go.focus(); return }
    else if (v.length < (o.inp.maxLength || 12)) { const ch = v.length === 0 ? key : (o.low ? key.toLowerCase() : key); o.inp.value = v + ch; if (v.length === 0) o.low = true }
    try { tone && 0 } catch (e) { }
  }
  if (k === 'back') { const v = o.inp.value || ''; if (v) o.inp.value = v.slice(0, -1); else HH.osk = null }
  if (k === 'start') { HH.osk = null; const go = o.inp.parentNode && o.inp.parentNode.querySelector('.mbtn'); if (go) go.focus() }
}
function drawOSK(g) {
  const o = HH.osk; if (!o) return;
  const rows = OSK_ROWS.map(r => typeof r === 'string' ? [...r] : r), w = 520, h = 250, x = (SW - w) / 2, y = SH - h - 10;
  panel(g, x, y, w, h, { fill: C.ink, edge: C.gold });
  rr(g, x + 20, y + 14, w - 40, 36, '#000');
  const v = o.inp.value || ''; text(g, v || ' ', x + 32, y + 40, { font: F.body, color: C.cream });
  if (Math.floor(performance.now() / 400) % 2) { g.font = F.body; rr(g, x + 34 + g.measureText(v).width, y + 20, 2, 24, C.gold) }
  rows.forEach((row, r) => {
    const kw = r === 3 ? 140 : 44, gap = 4, rw = row.length * (kw + gap) - gap, rx = x + (w - rw) / 2, ry = y + 62 + r * 42;
    row.forEach((k, c) => {
      const on = r === o.r && c === o.c, lab = k.length === 1 && o.low && v.length ? k.toLowerCase() : k;
      rr(g, rx + c * (kw + gap), ry, kw, 36, on ? C.gold : C.panel2);
      text(g, lab, rx + c * (kw + gap) + kw / 2, ry + 26, { font: k.length > 1 ? F.small : F.body, color: on ? C.ink : C.cream, align: 'center', shadow: !on });
    });
  });
  hints(g, [['A', 'Type'], ['B', 'Delete'], ['START', 'Done']], x + w / 2, y + h - 10, 'center');
}

/* ---------- controller: one filtered pad for the game, edge events for us ---------- */
const PADS = { prev: {}, rep: 0, dir: null };
function hostPad() { try { const l = HOST_NAV.getGamepads ? HOST_NAV.getGamepads() : []; for (const p of l) if (p && p.connected !== false) return p } catch (e) { } return null }
function readPad() {
  const p = hostPad(); if (!p) return null;
  const b = i => !!(p.buttons[i] && (p.buttons[i].pressed || p.buttons[i].value > .5));
  const ax = p.axes[0] || 0, ay = p.axes[1] || 0, ry = p.axes[3] || 0;
  const s = { A: b(0), B: b(1), X: b(2), Y: b(3), L1: b(4), R1: b(5), L2: b(6), R2: b(7), SEL: b(8), ST: b(9), U: b(12) || ay < -.5, D: b(13) || ay > .5, L: b(14) || ax < -.5, R: b(15) || ax > .5, RY: ry, raw: p };
  if (HH.swapAB) { const t = s.A; s.A = s.B; s.B = t }
  return s;
}
let PAD_NOW = null, SWALLOW = new Set();
function padEdges(dt) {
  const s = PAD_NOW = readPad(); if (!s) return { s: null, e: {}, fire: null };
  const e = {}; for (const k of ['A', 'B', 'X', 'Y', 'L1', 'R1', 'L2', 'R2', 'SEL', 'ST']) e[k] = s[k] && !PADS.prev[k];
  const dir = s.U ? 'up' : s.D ? 'down' : s.L ? 'left' : s.R ? 'right' : null; let fire = null;
  if (dir !== PADS.dir) { PADS.dir = dir; PADS.rep = .34; fire = dir } else if (dir) { PADS.rep -= dt; if (PADS.rep <= 0) { PADS.rep = .09; fire = dir } }
  PADS.prev = s; return { s, e, fire };
}
/* the pad the game reads: same shape as a browser standard gamepad, with buttons we have already used masked out */
const HOST_NAV = globalThis.navigator;
function gamePad() {
  const s = PAD_NOW; if (!s || HH.title || HH.osk) return [];
  const raw = s.raw, btn = i => ({ pressed: false, value: 0 });
  const map = { 0: s.A, 1: s.B, 2: s.X, 3: s.Y, 4: s.L1, 5: s.R1, 6: s.L2, 7: s.R2, 8: s.SEL, 9: s.ST, 12: s.U, 13: s.D, 14: s.L, 15: s.R };
  const buttons = []; for (let i = 0; i < 17; i++) { const on = !!map[i] && !SWALLOW.has(i); buttons.push({ pressed: on, touched: on, value: on ? 1 : 0 }) }
  const axes = [SWALLOW.has(14) || SWALLOW.has(15) ? 0 : (raw.axes[0] || 0), SWALLOW.has(12) || SWALLOW.has(13) ? 0 : (raw.axes[1] || 0), 0, 0];
  return [{ id: 'R36S', index: 0, connected: true, mapping: 'standard', buttons, axes, timestamp: performance.now() }];
}
const navigator = new Proxy(HOST_NAV, { get(t, k) { if (k === 'getGamepads') return gamePad; if (k === 'vibrate') return () => false; const v = t[k]; return typeof v === 'function' ? v.bind(t) : v } });

let LASTI = 0;
function uiInput(t) {
  const dt = Math.min(.05, LASTI ? (t - LASTI) / 1000 : .016); LASTI = t;
  const { s, e, fire } = padEdges(dt); SWALLOW.clear(); if (!s) return;
  if (HH.title) return titleInput(e, fire);
  if (HH.osk) { if (fire) oskKey(fire); if (e.A) oskKey('ok'); if (e.B) oskKey('back'); if (e.ST) oskKey('start'); return }
  /* A on a focused name box opens the keyboard */
  if (e.A && FOCUS && FOCUS.tagName === 'INPUT' && vis(FOCUS)) { oskOpen(FOCUS); SWALLOW.add(0); return }
  /* cards: up/down scroll the text, left/right walk the buttons */
  const cw = $('cardWrap');
  if (cw && !cw.hidden && $('zoom').hidden) {
    SWALLOW.add(12); SWALLOW.add(13);
    const st = HH.scroll.card; if (st) { if (s.U) st.t -= 380 * dt; if (s.D) st.t += 380 * dt; if (s.RY) st.t += s.RY * 500 * dt; if (e.L2) st.t -= 300; if (e.R2) st.t += 300 }
  }
  /* long menus with one button (journal, credits): the d-pad scrolls the text */
  const fl = HH.flow;
  if (fl && fl.frame >= HH.frameN - 1 && fl.key !== 'card' && fl.key !== 'list' && fl.n <= 1 && fl.total > fl.h && !$('dialog').hidden === false) {
    SWALLOW.add(12); SWALLOW.add(13); if (s.U) fl.st.t -= 380 * dt; if (s.D) fl.st.t += 380 * dt;
  }
  /* links can't open on the handheld */
  if (e.A && FOCUS && FOCUS.tagName === 'A' && vis(FOCUS)) { SWALLOW.add(0); HH.note = { t: performance.now(), s: 'Links open on the website: azalah.github.io' } }
  /* SELECT opens a quick help sheet anywhere in the world */
  if (e.SEL && !anyModal()) HH.help = !HH.help;
  if (HH.help) { if (e.B || e.A || e.ST) { HH.help = false; SWALLOW.add(0); SWALLOW.add(1); SWALLOW.add(9) } }
}
function anyModal() { return ['dialog', 'cardWrap', 'listWrap', 'pauseWrap', 'uiWrap', 'perfWrap', 'elevPanel'].some(id => { const e = $(id); return e && !e.hidden }) }
function drawHelp(g) {
  if (!HH.help) return;
  const items = [['D-pad', 'Walk, move through menus'], ['A', 'Talk, look, use, confirm'], ['B', 'Back, leave, stand up'], ['X', 'Perform at the piano'], ['Y', 'Every exhibit'], ['L1 R1', 'Change song at the piano'], ['START', 'Pause menu, journal, settings'], ['SELECT', 'This help']];
  const w = 460, h = 70 + items.length * 32, x = (SW - w) / 2, y = (SH - h) / 2;
  rr(g, 0, 0, SW, SH, 'rgba(6,5,14,.75)'); panel(g, x, y, w, h);
  text(g, 'Controls', x + w / 2, y + 34, { font: F.h2, color: C.gold, align: 'center' });
  items.forEach(([k, t], i) => { glyph(g, x + 30, y + 74 + i * 32, k); text(g, t, x + 130, y + 75 + i * 32) });
}

/* ---------- paint everything, in the order the browser stacked it ---------- */
let LASTT = 0;
function paint(t) {
  HH.frameN = (HH.frameN || 0) + 1;
  const dt = Math.min(.05, LASTT ? (t - LASTT) / 1000 : .016); LASTT = t;
  const g = G2; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
  if (HH.title) { drawTitle(g, dt); g.restore(); return }
  if (GAMECV) g.drawImage(GAMECV, 0, 0, SW, SH);
  const perf = $('perfCv'), cook = $('cookCv');
  const full = (perf && !perf.hidden) || (cook && !cook.hidden);
  if (!full) { drawHUD(g); drawNowPlaying(g); drawPrompt(g); drawSubtitle(g) }
  if (perf && !perf.hidden) drawImg(g, perf, 0, 0, SW, SH);
  if (cook && !cook.hidden) drawImg(g, cook, 0, 0, SW, SH);
  drawDialog(g);
  const pw = $('pauseWrap'); if (pw && !pw.hidden) modal(g, 'pm' + $('pmTitle').textContent, $('pmTitle').textContent, $('pmBody'), { w: 540 });
  drawList(g); drawCard(g);
  const zw = $('zoom'); if (zw && !zw.hidden) { rr(g, 0, 0, SW, SH, '#000'); const f = fitImg(zw.querySelector('img')); if (f) { const s = Math.min(SW / f.w, SH / f.h); g.imageSmoothingEnabled = true; drawImg(g, f.im, (SW - f.w * s) / 2, (SH - f.h * s) / 2, f.w * s, f.h * s) } }
  const pf = $('perfWrap'); if (pf && !pf.hidden) modal(g, 'perf' + $('perfTitle').textContent, $('perfTitle').textContent, $('perfBody'), { w: 560 });
  drawElevator(g); drawAnnounce(g);
  const uw = $('uiWrap'); if (uw && !uw.hidden) modal(g, 'ui' + $('uiTitle').textContent, $('uiTitle').textContent, $('uiBody'), { w: 560, hints: FOCUS && FOCUS.tagName === 'INPUT' ? [['A', 'Type name'], ['▼', 'Next'], ['B', 'Back']] : null });
  if (HH.note && performance.now() - HH.note.t < 2600) { g.font = F.bodyS; const w = g.measureText(HH.note.s).width + 30; panel(g, (SW - w) / 2, 40, w, 34, { edge: C.cyan, notch: false }); text(g, HH.note.s, SW / 2, 63, { font: F.bodyS, color: C.cyan, align: 'center' }) }
  drawToast(g, dt); drawSmallNotes(g); drawHelp(g); drawLoading(g); drawOSK(g); drawFade(g, dt);
  g.restore();
}
