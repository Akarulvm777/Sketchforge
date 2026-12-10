/* ---------- Pixel art studio (3.16) ----------
   • New pixel file (File › 🟩 New pixel art…, Home, first start): three kinds — Pixel art (16–256 px square or any
     size), Sprite animation (frame size × frames, onion skin on, Animation workspace), Game tileset (tile size ×
     tiles, a Guide layer with the tile grid). A pixel file sets state.pixelArt (in DOC_FIELDS, saved doc.pixelArt):
     the canvas shows crisp pixels (body.pixel-doc → image-rendering: pixelated), exports scale without blur.
   • Pixel tools (group "Pixel art"): Pixel pen (square 1–8 px, Pixel-perfect: no doubled L corners), Pixel eraser,
     Dither pen (checker / 25 % / 75 % patterns stuck to the page), Shade pen (each pixel one step darker / lighter
     along the colour set, or by value), Pixel line / rectangle / ellipse (exact pixels, Bresenham / midpoint),
     Pixel fill (exact colour, no blur, 4-way; "same colour everywhere" option). They paint whole pixels straight into
     the layer (acquireCel → one undo step per stroke: celEntry), in the layer's own pixels (localMapper), mirrored by
     Symmetry, inside the selection.
   • Pixel menu: grid (shown when zoomed in ≥ 6×), pixel-perfect, tile preview (the picture repeated 3 × 3 in a small
     window, for seamless tiles), retro palettes as colour sets, upscaled PNG (×2…×16), sprite sheet + JSON for games.
   Pure helpers (unit tests): pxLine, pxPerfect, pxEllipse, pxDither, pxFlood, pxShade, pxSheetLayout. */
const PIXEL = prefs.json('pixel.v1', null) || {};
Object.assign(PIXEL, { grid: PIXEL.grid !== false, perfect: PIXEL.perfect !== false, size: PIXEL.size || 1, dither: PIXEL.dither || 'checker', shadeDir: PIXEL.shadeDir || 'dark', fillAll: !!PIXEL.fillAll, filled: !!PIXEL.filled });
const pixelSave = () => prefs.setJson('pixel.v1', { grid: PIXEL.grid, perfect: PIXEL.perfect, size: PIXEL.size, dither: PIXEL.dither, shadeDir: PIXEL.shadeDir, fillAll: PIXEL.fillAll, filled: PIXEL.filled });
/* pure: the pixels of a straight line (Bresenham) */
function pxLine(x0, y0, x1, y1) {
  x0 = Math.floor(x0); y0 = Math.floor(y0); x1 = Math.floor(x1); y1 = Math.floor(y1);
  const out = [], dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (;;) { out.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  return out;
}
/* pure: pixel-perfect path — drop the corner pixel of every L (a, b, c with a–c diagonal neighbours) */
function pxPerfect(path) {
  const out = [];
  for (const p of path) {
    if (out.length && out[out.length - 1][0] === p[0] && out[out.length - 1][1] === p[1]) continue;
    out.push(p);
    const n = out.length;
    if (n >= 3) { const a = out[n - 3], c = out[n - 1]; if (Math.abs(a[0] - c[0]) === 1 && Math.abs(a[1] - c[1]) === 1) out.splice(n - 2, 1); }
  }
  return out;
}
/* pure: outline pixels of the ellipse that fits the box (x0, y0)–(x1, y1), inclusive */
function pxEllipse(x0, y0, x1, y1, filled) {
  const ax = Math.min(x0, x1), bx = Math.max(x0, x1), ay = Math.min(y0, y1), by = Math.max(y0, y1);
  const cx = (ax + bx) / 2, cy = (ay + by) / 2, rx = (bx - ax) / 2 + 0.5, ry = (by - ay) / 2 + 0.5, set = new Set(), out = [];
  const add = (x, y) => { const k = x + ',' + y; if (!set.has(k)) { set.add(k); out.push([x, y]); } };
  for (let y = ay; y <= by; y++) {
    const dy = (y + 0.5 - (cy + 0.5)) / ry, w = rx * Math.sqrt(Math.max(0, 1 - dy * dy)), l = Math.round(cx + 0.5 - w), r = Math.round(cx + 0.5 + w) - 1;
    if (r < l) continue;
    if (filled) for (let x = l; x <= r; x++) add(x, y); else { add(l, y); add(r, y); }
  }
  if (!filled) for (let x = ax; x <= bx; x++) { // close the top / bottom gaps
    const dx = (x + 0.5 - (cx + 0.5)) / rx, h = ry * Math.sqrt(Math.max(0, 1 - dx * dx)), t = Math.round(cy + 0.5 - h), b = Math.round(cy + 0.5 + h) - 1;
    if (b >= t) { add(x, t); add(x, b); }
  }
  return out;
}
/* pure: does the dither pattern paint this page pixel? */
function pxDither(x, y, pat) {
  if (pat === '25') return x % 2 === 0 && y % 2 === 0;
  if (pat === '75') return !(x % 2 === 1 && y % 2 === 1);
  if (pat === 'lines') return y % 2 === 0;
  return (x + y) % 2 === 0;
}
/* pure: indices of the pixels joined to (x, y) with exactly its colour (4-way), or every pixel of that colour */
function pxFlood(data, w, h, x, y, all) {
  const i0 = (y * w + x) * 4, c = [data[i0], data[i0 + 1], data[i0 + 2], data[i0 + 3]], same = i => data[i] === c[0] && data[i + 1] === c[1] && data[i + 2] === c[2] && data[i + 3] === c[3];
  const out = [];
  if (all) { for (let i = 0; i < w * h; i++) if (same(i * 4)) out.push(i); return out; }
  const seen = new Uint8Array(w * h), st = [y * w + x]; seen[y * w + x] = 1;
  while (st.length) {
    const p = st.pop(); out.push(p); const px = p % w, py = (p - px) / w;
    for (const [nx, ny] of [[px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]]) {
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue; const q = ny * w + nx;
      if (!seen[q] && same(q * 4)) { seen[q] = 1; st.push(q); }
    }
  }
  return out;
}
/* pure: one step darker / lighter: the next colour of the palette by brightness when the colour is in it, else value ±15 % with a hue nudge (pixel artists' "hue shifting": shadows cooler, lights warmer) */
function pxShade(hex, dir, palette) {
  const lum = h => { const [r, g, b] = hexToRgb(h); return 0.299 * r + 0.587 * g + 0.114 * b; };
  const pal = (palette || []).map(h => h.toLowerCase()), i = pal.indexOf(hex.toLowerCase());
  if (i >= 0 && pal.length > 1) {
    const sorted = pal.slice().sort((a, b) => lum(a) - lum(b)), j = sorted.indexOf(hex.toLowerCase());
    return sorted[clamp(j + (dir === 'dark' ? -1 : 1), 0, sorted.length - 1)];
  }
  const { h, s, v } = hexToHsv(hex);
  return dir === 'dark' ? hsvToHex((h + 360 - 12 * Math.sign(h - 240 || 1)) % 360, clamp(s + 0.08, 0, 1), clamp(v - 0.15, 0, 1))
    : hsvToHex((h + 360 + 8 * Math.sign(60 - h || 1)) % 360, clamp(s - 0.05, 0, 1), clamp(v + 0.15, 0, 1));
}
/* pure: frame boxes of a sprite sheet (one row up to 8 frames per row) */
function pxSheetLayout(n, fw, fh, perRow = 8) {
  const cols = Math.min(n, perRow), rows = Math.ceil(n / cols), frames = [];
  for (let i = 0; i < n; i++) frames.push({ x: (i % cols) * fw, y: Math.floor(i / cols) * fh, w: fw, h: fh });
  return { w: cols * fw, h: rows * fh, cols, rows, frames };
}
/* ---- painting ---- */
let PXS = null; // the stroke: { t, lm, base (copy of the cel), done: Set, path, box }
const pxTool = () => ['pxpen', 'pxeraser', 'pxdither', 'pxshade'].includes(state.tool);
function pxBegin(o) {
  const layer = canPaint(); if (!layer) return false;
  if (layer.vector || layer.textLayer) { toast('Pixel tools paint on a normal layer'); return false; }
  const t = acquireCel(layer), lm = localMapper(layer), base = makeCanvas(t.cel.width, t.cel.height);
  base.getContext('2d').drawImage(t.cel, 0, 0);
  let selData = null;
  if (sel.active && sel.mask) { try { selData = sel.mask.getContext('2d').getImageData(0, 0, sel.mask.width, sel.mask.height).data; } catch (e) { /* no mask */ } }
  PXS = { t, lm, base, done: new Set(), path: [], box: [Infinity, Infinity, -Infinity, -Infinity], sel: selData, pal: typeof csSet === 'function' ? csSet().colors : [] };
  o.px = PXS; return true;
}
const pxMapped = (x, y) => { const [lx, ly] = PXS.lm.map(x, y); return [Math.floor(lx), Math.floor(ly)]; };
function pxSpots(x, y) { // the pixel and its mirrors (Symmetry), in layer pixels
  const out = [pxMapped(x + 0.5, y + 0.5)];
  if (typeof symOn === 'function' && symOn()) for (const m of symMats()) { const [sx, sy] = applyMat(m, x + 0.5, y + 0.5); out.push(pxMapped(sx, sy)); }
  return out;
}
function pxPut(x, y, mode) { // one (page) pixel of the current tool, with the brush size
  const g = PXS.t.ctx, W = PXS.t.cel.width, H = PXS.t.cel.height, n = mode === 'shape' ? 1 : PIXEL.size, o = Math.floor((n - 1) / 2);
  for (const [cx, cy] of pxSpots(x, y)) for (let dy = 0; dy < n; dy++) for (let dx = 0; dx < n; dx++) {
    const px = cx - o + dx, py = cy - o + dy;
    if (px < 0 || py < 0 || px >= W || py >= H) continue;
    if (PXS.sel && PXS.sel[(py * W + px) * 4 + 3] < 128) continue;
    const tool = mode === 'shape' ? 'pxpen' : state.tool;
    if (tool === 'pxdither' && !pxDither(px, py, PIXEL.dither)) continue;
    if (tool === 'pxshade') {
      const k = px + ',' + py; if (PXS.done.has(k)) continue; PXS.done.add(k); // each pixel once per stroke
      const d = PXS.base.getContext('2d').getImageData(px, py, 1, 1).data; if (d[3] < 8) continue;
      g.fillStyle = pxShade(rgbToHex(d[0], d[1], d[2]), PIXEL.shadeDir, PXS.pal);
      g.clearRect(px, py, 1, 1); g.fillRect(px, py, 1, 1);
    } else if (tool === 'pxeraser') g.clearRect(px, py, 1, 1);
    else { g.fillStyle = state.color; g.clearRect(px, py, 1, 1); g.fillRect(px, py, 1, 1); }
    const b = PXS.box; b[0] = Math.min(b[0], px); b[1] = Math.min(b[1], py); b[2] = Math.max(b[2], px + 1); b[3] = Math.max(b[3], py + 1);
  }
}
function pxRestore(x, y) { // undo one pixel of this stroke (pixel-perfect corner), mirrors included
  const n = PIXEL.size, o = Math.floor((n - 1) / 2), g = PXS.t.ctx;
  for (const [cx, cy] of pxSpots(x, y)) { g.clearRect(cx - o, cy - o, n, n); g.drawImage(PXS.base, cx - o, cy - o, n, n, cx - o, cy - o, n, n); }
}
function pxCommit() {
  const S = PXS; PXS = null; if (!S) return;
  const [x0, y0, x1, y1] = S.box;
  if (!(x1 > x0)) { releaseCel(S.t); return; }
  const b = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  S.t.cel._ink = true; S.t.cel._sv = (S.t.cel._sv || 0) + 1;
  pushHistory(celEntry(S.t, b, crop(S.base, b), crop(S.t.cel, b)));
  if (state.tool !== 'pxeraser') addRecent(state.color);
  refreshStage(); afterEdit(true);
}
const PX_FREEHAND = {
  ddDown(o) { if (!pxBegin(o)) return; const p = [Math.floor(o.x0), Math.floor(o.y0)]; PXS.path.push(p); pxPut(p[0], p[1]); },
  ddMove(o) {
    if (!PXS) return;
    for (const p of pxLine(o.px, o.py, o.x1, o.y1).slice(1)) {
      PXS.path.push(p); pxPut(p[0], p[1]);
      const P = PXS.path, n = P.length; // pixel-perfect: an L corner just made is put back
      if (PIXEL.perfect && PIXEL.size === 1 && state.tool !== 'pxshade' && n >= 3) {
        const a = P[n - 3], c = P[n - 1];
        if (Math.abs(a[0] - c[0]) === 1 && Math.abs(a[1] - c[1]) === 1) { pxRestore(P[n - 2][0], P[n - 2][1]); P.splice(n - 2, 1); }
      }
    }
  },
  ddEnd() { pxCommit(); },
  // a second finger landed (pinch / two-finger undo): put back what the first finger painted, no undo step
  ddCancel() { const S = PXS; PXS = null; if (!S) return; S.t.ctx.save(); S.t.ctx.globalCompositeOperation = 'copy'; S.t.ctx.drawImage(S.base, 0, 0); S.t.ctx.restore(); S.t.cel._sv = (S.t.cel._sv || 0) + 1; S.t.cel._bb = undefined; releaseCel(S.t); refreshStage(); }
};
const pxShapePts = o => {
  const x0 = Math.floor(o.x0), y0 = Math.floor(o.y0); let x1 = Math.floor(o.x1), y1 = Math.floor(o.y1);
  if (o.shift && state.tool !== 'pxline') { const s = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); x1 = x0 + s * Math.sign(x1 - x0 || 1); y1 = y0 + s * Math.sign(y1 - y0 || 1); }
  if (state.tool === 'pxline') return pxLine(x0, y0, x1, y1);
  if (state.tool === 'pxellipse') return pxEllipse(x0, y0, x1, y1, PIXEL.filled);
  const out = [], ax = Math.min(x0, x1), bx = Math.max(x0, x1), ay = Math.min(y0, y1), by = Math.max(y0, y1);
  for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) if (PIXEL.filled || x === ax || x === bx || y === ay || y === by) out.push([x, y]);
  return out;
};
const PX_SHAPE = {
  ddEnd(o) { const fake = {}; if (!pxBegin(fake)) return; for (const [x, y] of pxShapePts(o)) pxPut(x, y, 'shape'); pxCommit(); },
  ddPreview(g, S, o) { // the exact pixels, drawn as cells of the zoomed view
    g.fillStyle = state.color; g.globalAlpha = 0.75;
    for (const [x, y] of pxShapePts(o)) { const a = S(x, y), b = S(x + 1, y + 1); g.fillRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(1, Math.abs(b[0] - a[0])), Math.max(1, Math.abs(b[1] - a[1]))); }
  }
};
function pxFill(o) {
  const layer = canPaint(); if (!layer) return;
  const t = acquireCel(layer), lm = localMapper(layer), [lx, ly] = lm.map(o.x0, o.y0), x = Math.floor(lx), y = Math.floor(ly), W = t.cel.width, H = t.cel.height;
  if (x < 0 || y < 0 || x >= W || y >= H) { releaseCel(t); return; }
  const im = t.ctx.getImageData(0, 0, W, H), d = im.data, before = makeCanvas(W, H); before.getContext('2d').putImageData(im, 0, 0);
  const [r, gg, b] = hexToRgb(state.color), idx = pxFlood(d, W, H, x, y, PIXEL.fillAll);
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (const p of idx) { d[p * 4] = r; d[p * 4 + 1] = gg; d[p * 4 + 2] = b; d[p * 4 + 3] = 255; const px = p % W, py = (p - px) / W; x0 = Math.min(x0, px); y0 = Math.min(y0, py); x1 = Math.max(x1, px + 1); y1 = Math.max(y1, py + 1); }
  if (!idx.length) { releaseCel(t); return; }
  t.ctx.putImageData(im, 0, 0); t.cel._ink = true; t.cel._sv = (t.cel._sv || 0) + 1;
  const bx = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  pushHistory(celEntry(t, bx, crop(before, bx), crop(t.cel, bx))); addRecent(state.color); refreshStage(); afterEdit(true);
}
/* ---- props ---- */
function pxProps(body) {
  const tool = state.tool;
  const row = (label, html) => { const l = document.createElement('label'); l.className = 'slider'; l.innerHTML = `<span>${label}</span>${html}`; body.appendChild(l); return l; };
  if (['pxpen', 'pxeraser', 'pxdither'].includes(tool)) {
    const r = row('Size', `<input type="range" min="1" max="8" step="1" value="${PIXEL.size}"><output>${PIXEL.size} px</output>`);
    r.querySelector('input').oninput = e => { PIXEL.size = +e.target.value; r.querySelector('output').textContent = PIXEL.size + ' px'; pixelSave(); };
  }
  if (['pxpen', 'pxeraser', 'pxdither'].includes(tool)) seg(body, [['on', 'Pixel-perfect'], ['off', 'Plain']], PIXEL.perfect ? 'on' : 'off', v => { PIXEL.perfect = v === 'on'; pixelSave(); refreshProps(); });
  if (tool === 'pxdither') seg(body, [['checker', 'Checker'], ['25', '25 %'], ['75', '75 %'], ['lines', 'Lines']], PIXEL.dither, v => { PIXEL.dither = v; pixelSave(); refreshProps(); });
  if (tool === 'pxshade') { seg(body, [['dark', 'Darker'], ['light', 'Lighter']], PIXEL.shadeDir, v => { PIXEL.shadeDir = v; pixelSave(); refreshProps(); }); hint(body, 'Each pixel you touch goes one step darker / lighter: along your colour set if the colour is in it, otherwise with a little hue shift (cooler shadows, warmer lights).'); }
  if (['pxrect', 'pxellipse'].includes(tool)) seg(body, [['off', 'Outline'], ['on', 'Filled']], PIXEL.filled ? 'on' : 'off', v => { PIXEL.filled = v === 'on'; pixelSave(); refreshProps(); });
  if (tool === 'pxfill') seg(body, [['off', 'Touching pixels'], ['on', 'Same colour everywhere']], PIXEL.fillAll ? 'on' : 'off', v => { PIXEL.fillAll = v === 'on'; pixelSave(); refreshProps(); });
  if (tool === 'pxpen') hint(body, 'Pixel-perfect removes the extra corner pixels of curves, for clean 1-pixel lines. Hold Shift with the line / shape tools for straight 45° lines and squares.');
}
/* ---- pixel files ---- */
const PX_PALETTES = [
  ['Pixel – Handheld 4 greens', ['#0f380f', '#306230', '#8bac0f', '#9bbc0f']],
  ['Pixel – Retro 16', ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8', '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa']],
  ['Pixel – Soft pastel 12', ['#2b2840', '#4a4a6a', '#8a7fa6', '#c9b8d9', '#f2e6f2', '#f5b8c4', '#e88a9e', '#f7d08a', '#b6e3a8', '#7cc6c0', '#7aa6e8', '#ffffff']],
  ['Pixel – Earth & forest 16', ['#1a1423', '#3d2c33', '#5e3b32', '#8c5a3c', '#c48a4f', '#e8c18a', '#f4ead5', '#2d4a2b', '#4f7a3a', '#8bb04f', '#c6d97a', '#2b3a5c', '#4d6a99', '#86a8d1', '#a8323e', '#e86a4f']],
  ['Pixel – Neon night 8', ['#0b0b1a', '#2a1b4d', '#5b2a86', '#ff3fd8', '#22e4ff', '#7d8cff', '#ffe066', '#ffffff']]
];
function pixelPalette(i) {
  if (typeof CSETS === 'undefined' || !CSETS) csLoad();
  const [name, cols] = PX_PALETTES[i]; let k = CSETS.sets.findIndex(s => s.name === name);
  if (k < 0) { CSETS.sets.push({ name, colors: cols.slice() }); k = CSETS.sets.length - 1; }
  CSETS.cur = k; csSave(); renderColorSets(); setColor(cols[Math.min(1, cols.length - 1)]);
}
function pixelModeSync() { document.body.classList.toggle('pixel-doc', !!state.pixelArt); drawOverlay(); }
function pixelNew(kind, o) {
  o = o || {};
  if (kind === 'sprite') {
    const fw = o.fw || 32, n = o.frames || 8;
    newDocument(fw, fw, n, o.fps || 8, false, o.name || 'Sprite');
    state.onion = { on: true, before: 1, after: 0 }; state.pixelArt = true;
    if (typeof setMode === 'function') setMode('anim', true);
  } else if (kind === 'tiles') {
    const ts = o.tile || 16, cols = o.cols || 8, rows = o.rows || 8;
    newDocument(ts * cols, ts * rows, 1, 12, false, o.name || 'Tileset'); state.pixelArt = true; state.pixelTile = ts;
    const l = createLayer('Tile grid (not exported)'); l.draft = true; l.opacity = 0.6; const g = l.cels.get(0).getContext('2d');
    g.fillStyle = '#4fc3ff'; for (let x = ts; x < ts * cols; x += ts) g.fillRect(x, 0, 1, ts * rows); for (let y = ts; y < ts * rows; y += ts) g.fillRect(0, y, ts * cols, 1);
    state.layers.splice(1, 0, l);
  } else {
    const s = o.size || 32; newDocument(o.w || s, o.h || s, 1, 12, false, o.name || 'Pixel art'); state.pixelArt = true;
  }
  if (o.palette != null && o.palette >= 0) pixelPalette(o.palette);
  history.undo.length = 0; history.redo.length = 0; dirty = false;
  bindAll(state.frame); refreshAll(); fit(); pixelModeSync();
  selectGroup('pixel'); selectTool('pxpen');
}
function pixelDialog(kind) {
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'pixelDlg';
  d.innerHTML = `<form method="dialog"><h5>🟩 New pixel file</h5>
    <div class="seg pxkind"><button type="button" data-k="art">🟩 Pixel art</button><button type="button" data-k="sprite">🏃 Sprite animation</button><button type="button" data-k="tiles">🧱 Game tileset</button></div>
    <div data-p="art"><label class="select"><span>Size</span><select id="pxSize"><option>16</option><option selected>32</option><option>48</option><option>64</option><option>128</option><option>256</option></select></label></div>
    <div data-p="sprite"><label class="select"><span>Frame size</span><select id="pxFw"><option>16</option><option selected>32</option><option>48</option><option>64</option></select></label>
      <label class="select"><span>Frames</span><select id="pxFrames"><option>4</option><option>6</option><option selected>8</option><option>12</option></select></label>
      <label class="select"><span>Speed</span><select id="pxFps"><option value="6">6 fps</option><option value="8" selected>8 fps</option><option value="12">12 fps</option></select></label></div>
    <div data-p="tiles"><label class="select"><span>Tile size</span><select id="pxTile"><option>8</option><option selected>16</option><option>32</option></select></label>
      <label class="select"><span>Tiles</span><select id="pxTiles"><option value="4">4 × 4</option><option value="8" selected>8 × 8</option><option value="16">16 × 16</option></select></label></div>
    <label class="select"><span>Palette</span><select id="pxPal"><option value="-1">Keep my colours</option>${PX_PALETTES.map((p, i) => `<option value="${i}"${i === 1 ? ' selected' : ''}>${escHtml(p[0].replace('Pixel – ', ''))}</option>`).join('')}</select></label>
    <p class="muted small" id="pxHint"></p>
    <div class="dialog-actions"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="ok" class="primary">Create</button></div></form>`;
  document.body.appendChild(d);
  const hints = { art: 'A small square canvas with crisp pixels. Zoom in and use the Pixel art tools.', sprite: 'Each frame is one drawing; onion skin shows the previous frame. Export: Pixel › Sprite sheet for games.', tiles: 'A sheet of game tiles with a grid (never exported). Pixel › Tile preview shows a tile repeated, to check it joins seamlessly.' };
  let k = kind || 'art';
  const show = () => { d.querySelectorAll('[data-k]').forEach(b => b.classList.toggle('on', b.dataset.k === k)); d.querySelectorAll('[data-p]').forEach(p => p.hidden = p.dataset.p !== k); d.querySelector('#pxHint').textContent = hints[k]; };
  d.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { k = b.dataset.k; show(); }); show();
  d.querySelector('[data-a=cancel]').onclick = () => d.remove();
  d.querySelector('[data-a=ok]').onclick = () => {
    const v = id => +d.querySelector(id).value, pal = v('#pxPal'); d.remove();
    if (k === 'sprite') pixelNew('sprite', { fw: v('#pxFw'), frames: v('#pxFrames'), fps: v('#pxFps'), palette: pal });
    else if (k === 'tiles') pixelNew('tiles', { tile: v('#pxTile'), cols: v('#pxTiles'), rows: v('#pxTiles'), palette: pal });
    else pixelNew('art', { size: v('#pxSize'), palette: pal });
  };
  d.showModal(); return d;
}
/* ---- tile preview (3 × 3) ---- */
function tilePreview(on) {
  let w = $('#tileWin');
  if (on === false || (on === undefined && w && !w.hidden)) { if (w) w.hidden = true; return; }
  if (!w) {
    w = document.createElement('div'); w.id = 'tileWin'; w.className = 'refwin tilewin';
    w.innerHTML = '<div class="refhead"><b>🔲 Tile preview</b><span style="flex:1"></span><button type="button" data-a="close">✕</button></div><canvas class="tileview"></canvas><p class="muted small" style="margin:0;padding:4px 8px 8px">The tile repeated 3 × 3: edges that do not match show as seams.</p>';
    document.body.appendChild(w); w.querySelector('[data-a=close]').onclick = () => { w.hidden = true; };
  }
  w.hidden = false; tileDraw();
  clearInterval(PIXEL.ti); PIXEL.ti = setInterval(() => { if (w.hidden || !w.isConnected) { clearInterval(PIXEL.ti); return; } if (state.frameCount > 1) tileDraw(); }, 1000 / Math.max(1, state.fps || 8));
}
function tileDraw() {
  const w = $('#tileWin'); if (!w || w.hidden) return;
  const anim = state.frameCount > 1 ? Math.floor(performance.now() / (1000 / (state.fps || 8))) % state.frameCount : state.frame; // 3.17: animated tiles play
  const ts = state.pixelTile || 0, src = compositeFrame(anim), tw = ts && ts < state.w ? ts : state.w, th = ts && ts < state.h ? ts : state.h;
  const cv = w.querySelector('canvas'), k = Math.max(1, Math.floor(240 / (Math.max(tw, th) * 3)));
  cv.width = tw * 3 * k; cv.height = th * 3 * k; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) g.drawImage(src, 0, 0, tw, th, i * tw * k, j * th * k, tw * k, th * k);
}
/* ---- exports ---- */
async function pixelExportPNG(scale) {
  const src = compositeFrame(state.frame, { skipPaper: true }), c = makeCanvas(state.w * scale, state.h * scale), g = c.getContext('2d');
  g.imageSmoothingEnabled = false; g.drawImage(src, 0, 0, c.width, c.height);
  download(await canvasToBlob(c), (state.name || 'pixel').replace(/[^\w\- ]+/g, '_') + `_x${scale}.png`);
}
async function pixelSpriteSheet(scale = 1) {
  const n = state.frameCount, fw = state.w * scale, fh = state.h * scale, L = pxSheetLayout(n, fw, fh);
  const c = makeCanvas(L.w, L.h), g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  for (let i = 0; i < n; i++) g.drawImage(compositeFrame(i, { skipPaper: true }), L.frames[i].x, L.frames[i].y, fw, fh);
  const base = (state.name || 'sprite').replace(/[^\w\- ]+/g, '_'), dur = Math.round(1000 / state.fps);
  const tags = state.pixelTags || [], json = { image: base + '.png', frameWidth: fw, frameHeight: fh, frameCount: n, fps: state.fps, columns: L.cols, rows: L.rows, frames: L.frames.map((f, i) => ({ index: i, ...f, duration: dur })),
    animations: Object.fromEntries(tags.map(t => [t.name, { from: t.from, to: t.to, frames: Array.from({ length: t.to - t.from + 1 }, (_, i) => t.from + i) }])) };
  const png = new Uint8Array(await (await canvasToBlob(c)).arrayBuffer()), enc = new TextEncoder(), files = [{ name: base + '.png', data: png }, { name: base + '.json', data: enc.encode(JSON.stringify(json, null, 1)) }];
  if (typeof pxAsepriteJson === 'function') files.push({ name: base + '_aseprite.json', data: enc.encode(JSON.stringify(pxAsepriteJson(base, L, dur, tags), null, 1)) }); // 3.17: for engine importers
  download(makeZip(files), base + '_spritesheet.zip');
  return json;
}
function pixelScaleAsk(then) {
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'pxScaleDlg';
  d.innerHTML = `<form method="dialog"><h5>Export bigger (crisp pixels)</h5><label class="select"><span>Scale</span><select id="pxScale">${[1, 2, 4, 8, 16].map(s => `<option value="${s}"${s === 8 ? ' selected' : ''}>× ${s} (${state.w * s} × ${state.h * s} px)</option>`).join('')}</select></label>
    <div class="dialog-actions"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="ok" class="primary">Export</button></div></form>`;
  document.body.appendChild(d);
  d.querySelector('[data-a=cancel]').onclick = () => d.remove();
  d.querySelector('[data-a=ok]').onclick = () => { const s = +d.querySelector('#pxScale').value; d.remove(); then(s); };
  d.showModal();
}
/* ---- grid ---- */
function pixelGrid() {
  if (!state.pixelArt || !PIXEL.grid || view.scale < 6) return;
  const g = ovl.getContext('2d'), S = (x, y) => docToScreen(x, y);
  g.save(); g.lineWidth = 1; g.strokeStyle = 'rgba(128,128,128,.28)'; g.beginPath();
  for (let x = 0; x <= state.w; x++) { const a = S(x, 0), b = S(x, state.h); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
  for (let y = 0; y <= state.h; y++) { const a = S(0, y), b = S(state.w, y); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); }
  g.stroke();
  if (state.pixelTile) { g.strokeStyle = 'rgba(79,195,255,.55)'; g.beginPath(); for (let x = 0; x <= state.w; x += state.pixelTile) { const a = S(x, 0), b = S(x, state.h); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } for (let y = 0; y <= state.h; y += state.pixelTile) { const a = S(0, y), b = S(state.w, y); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); } g.stroke(); }
  g.restore();
}
function installPixel() {
  const T = (name, icon, extra) => ({ name, kind: 'dragdraw', icon, props: pxProps, ...extra });
  Object.assign(TOOLDEF, {
    pxpen: T('Pixel pen', 'pen', PX_FREEHAND), pxeraser: T('Pixel eraser', 'eraser', PX_FREEHAND), pxdither: T('Dither pen', 'pen', PX_FREEHAND), pxshade: T('Shade pen (darker / lighter)', 'brush', PX_FREEHAND),
    pxline: T('Pixel line', 'line', PX_SHAPE), pxrect: T('Pixel rectangle', 'rect', PX_SHAPE), pxellipse: T('Pixel ellipse', 'oval', PX_SHAPE),
    pxfill: T('Pixel fill', 'fill', { ddEnd: pxFill }) // on release: a pinch / two-finger tap never fills
  });
  for (const id of ['pxpen', 'pxeraser', 'pxdither', 'pxshade', 'pxline', 'pxrect', 'pxellipse', 'pxfill']) if (!settings[id]) settings[id] = {};
  if (typeof TOOL_TIPS === 'object') Object.assign(TOOL_TIPS, {
    pxpen: 'Paints whole square pixels. Pixel-perfect keeps lines 1 pixel thin without extra corners.', pxeraser: 'Erases whole pixels.',
    pxdither: 'Paints a checker (or 25 % / 75 % / lines) pattern for smooth gradients in pixel art.', pxshade: 'Makes each pixel you touch one step darker or lighter, for quick shading.',
    pxline: 'Drag a perfectly stepped pixel line (Shift: 45°).', pxrect: 'Drag a pixel rectangle, outline or filled (Shift: square).', pxellipse: 'Drag a clean pixel circle / ellipse (Shift: circle).',
    pxfill: 'Fills exactly the pixels of the same colour — no blurry edges.'
  });
  if (!GROUPS.some(g => g.id === 'pixel')) {
    const at = GROUPS.findIndex(g => g.id === 'pack');
    GROUPS.splice(at < 0 ? GROUPS.length : at + 1, 0, { id: 'pixel', name: 'Pixel art', key: '', icon: 'pen', subs: ['pxpen', 'pxeraser', 'pxdither', 'pxshade', 'pxline', 'pxrect', 'pxellipse', 'pxfill'] });
  }
  if (state.pixelArt === undefined) { state.pixelArt = false; state.pixelTile = 0; }
  hookAfter('refreshAll', pixelModeSync, 50);
  hookAfter('drawOverlay', pixelGrid, 60);
  hookAfter('markDirty', () => { clearTimeout(PIXEL.tt); PIXEL.tt = setTimeout(tileDraw, 250); }, 60);
  Object.assign(CMD, {
    pixelNew: () => pixelDialog('art'), spriteNew: () => pixelDialog('sprite'), tilesNew: () => pixelDialog('tiles'),
    pixelGrid: () => { PIXEL.grid = !PIXEL.grid; pixelSave(); drawOverlay(); toast('Pixel grid ' + (PIXEL.grid ? 'on (zoom in to see it)' : 'off')); },
    pixelPerfect: () => { PIXEL.perfect = !PIXEL.perfect; pixelSave(); refreshProps(); toast('Pixel-perfect lines ' + (PIXEL.perfect ? 'on' : 'off')); },
    pixelMode: () => { state.pixelArt = !state.pixelArt; markDirty(); pixelModeSync(); toast(state.pixelArt ? 'Pixel mode on: crisp pixels and the pixel grid' : 'Pixel mode off'); },
    tilePreview: () => tilePreview(), pixelExport: () => pixelScaleAsk(pixelExportPNG), pixelSheet: () => pixelScaleAsk(s => pixelSpriteSheet(s))
  });
  PX_PALETTES.forEach((p, i) => { CMD['pxPal' + i] = () => pixelPalette(i); });
  if (!MENUS.some(m => m[0] === 'Pixel')) {
    const at = MENUS.findIndex(m => m[0] === 'Animation');
    MENUS.splice(at < 0 ? MENUS.length - 1 : at, 0, ['Pixel', [['🟩 New pixel art…', 'pixelNew'], ['🏃 New sprite animation…', 'spriteNew'], ['🧱 New game tileset…', 'tilesNew'], '-',
      ['Pixel grid (on / off)', 'pixelGrid'], ['Pixel-perfect lines (on / off)', 'pixelPerfect'], ['Pixel mode for this file (on / off)', 'pixelMode'], ['🔲 Tile preview', 'tilePreview'], '-',
      ...PX_PALETTES.map((p, i) => ['🎨 ' + p[0].replace('Pixel – ', '') + ' palette', 'pxPal' + i]), '-',
      ['Export bigger PNG (crisp)…', 'pixelExport'], ['Export sprite sheet + JSON (games)…', 'pixelSheet']]]);
  }
  const F = MENUS.find(m => m[0] === 'File');
  if (F && !F[1].some(x => Array.isArray(x) && x[1] === 'pixelNew')) { const i = F[1].findIndex(x => Array.isArray(x) && x[1] === 'tpl_bounce'); F[1].splice(i < 0 ? 2 : i, 0, ['🟩 New pixel art / sprite / tileset…', 'pixelNew']); }
}
