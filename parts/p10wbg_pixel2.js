/* ---------- Pixel art part 2 (3.17) ----------
   • Palette swap (Pixel › 🔁 Swap colours…): every colour used by the layer (or the whole file), in every frame, with a
     colour picker each; OK recolours exactly those pixels (red enemy → blue enemy). One undo step: the cels are
     replaced by recoloured copies inside timelineOp. Pure: pxColorsUsed, pxRecolor.
   • Animation tags (Pixel › 🏷 Animation tags…): state.pixelTags = [{ name, from, to }] (DOC_FIELDS, saved
     doc.pixelTags): "walk" = frames 1–4, "jump" = 5–8… The sprite-sheet zip then has the simple JSON with
     `animations` and an Aseprite-style JSON (frames + meta.frameTags) that Godot, Unity, Phaser and GameMaker importers read
     (pxAsepriteJson, pure).
   • Level / tile map (Pixel › 🗺 Make a level from this tileset…): a new file of W × H tiles keeps the tileset
     picture (state.tileSheet = { url, ts }, saved); the Tile stamp tool (pxtile) places the chosen tile snapped to the
     grid (Alt / right = erase a tile); the tile picker window #tilePick shows the tiles. Pure: pxTileAt.
   • Animated tiles: Tile preview plays the frames of an animated tileset (water, torches) at the file's speed. */
if (state.pixelTags === undefined) { state.pixelTags = []; state.tileSheet = null; }
/* pure: colours used by RGBA pixels (alpha ≥ 1), most used first: [{ hex, n }] */
function pxColorsUsed(data) {
  const m = new Map();
  for (let i = 0; i < data.length; i += 4) { if (!data[i + 3]) continue; const k = (data[i] << 16) | (data[i + 1] << 8) | data[i + 2]; m.set(k, (m.get(k) || 0) + 1); }
  return [...m].sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ hex: '#' + k.toString(16).padStart(6, '0'), n }));
}
/* pure: recolour in place by a { '#rrggbb': '#rrggbb' } map (alpha kept); returns the number of pixels changed */
function pxRecolor(data, map) {
  const tbl = new Map(); for (const [a, b] of Object.entries(map)) if (a.toLowerCase() !== b.toLowerCase()) tbl.set(parseInt(a.slice(1), 16), parseInt(b.slice(1), 16));
  let n = 0;
  for (let i = 0; i < data.length; i += 4) { if (!data[i + 3]) continue; const v = tbl.get((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]); if (v === undefined) continue; data[i] = v >> 16; data[i + 1] = (v >> 8) & 255; data[i + 2] = v & 255; n++; }
  return n;
}
/* pure: Aseprite-style sprite-sheet JSON ("array" frames + meta.frameTags), read by most game-engine importers */
function pxAsepriteJson(base, layout, durMs, tags) {
  return {
    frames: layout.frames.map((f, i) => ({ filename: `${base} ${i}.png`, frame: { x: f.x, y: f.y, w: f.w, h: f.h }, rotated: false, trimmed: false, spriteSourceSize: { x: 0, y: 0, w: f.w, h: f.h }, sourceSize: { w: f.w, h: f.h }, duration: durMs })),
    meta: { app: 'Inkvessa Draw', version: APP_VERSION, image: base + '.png', format: 'RGBA8888', size: { w: layout.w, h: layout.h }, scale: '1', frameTags: (tags || []).map(t => ({ name: t.name, from: t.from, to: t.to, direction: 'forward' })) }
  };
}
/* pure: the tile index under a page point, and the tile's box (x, y on the grid) */
function pxTileAt(x, y, ts) { const tx = Math.floor(x / ts), ty = Math.floor(y / ts); return { tx, ty, x: tx * ts, y: ty * ts }; }
/* ---- palette swap ---- */
function pxSwapLayers(all) { return all ? state.layers.filter(l => !l.paper && !l.draft && !l.vref && !l.adjust && !l.m3d) : [activeLayer()].filter(Boolean); }
function pxSwapColours(all) {
  const used = new Map();
  for (const l of pxSwapLayers(all)) for (const c of l.cels.values()) for (const { hex, n } of pxColorsUsed(c.getContext('2d').getImageData(0, 0, c.width, c.height).data)) used.set(hex, (used.get(hex) || 0) + n);
  return [...used].sort((a, b) => b[1] - a[1]).map(([hex, n]) => ({ hex, n }));
}
function pxSwapApply(map, all) {
  let n = 0;
  timelineOp(() => {
    for (const l of pxSwapLayers(all)) for (const [k, c] of [...l.cels]) {
      const im = c.getContext('2d').getImageData(0, 0, c.width, c.height), m = pxRecolor(im.data, map);
      if (!m) continue; n += m; const cc = copyCel(c, true); cc.getContext('2d').putImageData(im, 0, 0); cc._sv = (c._sv || 0) + 1; l.cels.set(k, cc);
    }
  });
  bindAll(state.frame); refreshStage(); return n;
}
function pxSwapDialog() {
  let all = false;
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'pxSwapDlg';
  d.innerHTML = `<form method="dialog"><h5>🔁 Swap colours</h5><p class="muted small" style="margin:0 0 6px">Every colour used, in every frame. Change one and those exact pixels change (keep a copy of the file to make a second colour version).</p>
    <div class="seg"><button type="button" data-w="layer" class="on">This layer</button><button type="button" data-w="all">Whole file</button></div>
    <div class="pxswap"></div><div class="dialog-actions"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="ok" class="primary">Swap</button></div></form>`;
  document.body.appendChild(d);
  const list = d.querySelector('.pxswap');
  const fill = () => {
    const cols = pxSwapColours(all).slice(0, 64);
    list.innerHTML = cols.length ? cols.map(c => `<label class="pxsw"><span class="swatch" style="background:${c.hex}" title="${c.hex}"></span><span>→</span><input type="color" value="${c.hex}" data-from="${c.hex}"><small class="muted">${c.n} px</small></label>`).join('') : '<p class="muted">No pixels on this layer.</p>';
  };
  d.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { all = b.dataset.w === 'all'; d.querySelectorAll('[data-w]').forEach(x => x.classList.toggle('on', x === b)); fill(); });
  d.querySelector('[data-a=cancel]').onclick = () => d.remove();
  d.querySelector('[data-a=ok]').onclick = () => { const map = {}; list.querySelectorAll('input[data-from]').forEach(i => { map[i.dataset.from] = i.value; }); d.remove(); const n = pxSwapApply(map, all); toast(n ? `${n} pixels recoloured` : 'Nothing changed'); };
  fill(); d.showModal(); return d;
}
/* ---- animation tags ---- */
function pxTagsDialog() {
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'pxTagDlg';
  const [lo, hi] = typeof playRange === 'function' ? playRange() : [0, state.frameCount - 1];
  const rows = () => (state.pixelTags || []).map((t, i) => `<div class="pxtag"><b>${escHtml(t.name)}</b><span>frames ${t.from + 1}–${t.to + 1}</span><button type="button" data-play="${i}" title="Play">▶</button><button type="button" data-del="${i}" title="Delete">✕</button></div>`).join('') || '<p class="muted small">No tags yet.</p>';
  d.innerHTML = `<form method="dialog"><h5>🏷 Animation tags</h5><p class="muted small" style="margin:0 0 6px">Name parts of your sprite (walk, jump, idle…). Game engines read them from the sprite-sheet JSON.</p>
    <div class="pxtags">${rows()}</div>
    <div class="pxtagadd"><input id="pxTagName" placeholder="walk" maxlength="32"><label>from <input id="pxTagFrom" type="number" min="1" max="${state.frameCount}" value="${lo + 1}"></label><label>to <input id="pxTagTo" type="number" min="1" max="${state.frameCount}" value="${hi + 1}"></label><button type="button" data-a="add">＋ Add</button></div>
    <div class="dialog-actions"><button type="button" data-a="ok" class="primary">Done</button></div></form>`;
  document.body.appendChild(d);
  const wire = () => {
    d.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { state.pixelTags.splice(+b.dataset.del, 1); markDirty(); d.querySelector('.pxtags').innerHTML = rows(); wire(); });
    d.querySelectorAll('[data-play]').forEach(b => b.onclick = () => { const t = state.pixelTags[+b.dataset.play]; state.playIn = t.from; state.playOut = t.to; renderTimeline(); gotoFrame(t.from); if (typeof togglePlay === 'function') togglePlay(); });
  };
  d.querySelector('[data-a=add]').onclick = () => {
    const name = d.querySelector('#pxTagName').value.trim() || 'anim', a = clamp(+d.querySelector('#pxTagFrom').value - 1, 0, state.frameCount - 1), b = clamp(+d.querySelector('#pxTagTo').value - 1, 0, state.frameCount - 1);
    state.pixelTags = (state.pixelTags || []).filter(t => t.name !== name).concat([{ name, from: Math.min(a, b), to: Math.max(a, b) }]); markDirty();
    d.querySelector('.pxtags').innerHTML = rows(); wire(); d.querySelector('#pxTagName').value = '';
  };
  d.querySelector('[data-a=ok]').onclick = () => d.remove();
  wire(); d.showModal(); return d;
}
/* ---- level / tile map ---- */
const TILEIMG = { url: '', img: null };
function tileImg() {
  const ts = state.tileSheet; if (!ts) return null;
  if (TILEIMG.url !== ts.url) { TILEIMG.url = ts.url; TILEIMG.img = new Image(); TILEIMG.img.onload = () => tilePickDraw(); TILEIMG.img.src = ts.url; }
  return TILEIMG.img.complete && TILEIMG.img.naturalWidth ? TILEIMG.img : null;
}
function pxLevelNew(tw = 20, th = 12) {
  const ts = state.pixelTile || 16, src = compositeFrame(state.frame, { skipPaper: true }), url = src.toDataURL('image/png'), name = (state.name || 'Tileset') + ' – level';
  pixelNew('art', { w: ts * tw, h: ts * th, name });
  state.pixelTile = ts; state.tileSheet = { url, ts, w: src.width, h: src.height };
  PIXEL.tileIdx = 0; markDirty(); dirty = false;
  selectTool('pxtile'); tilePick(true); drawOverlay();
  toast('Tap a tile in the tile picker, then tap or drag on the page to place it. Alt or right-click erases a tile.', 6000);
}
function tilePick(on) {
  let w = $('#tilePick');
  if (on === false || (on === undefined && w && !w.hidden)) { if (w) w.hidden = true; return; }
  if (!state.tileSheet) { toast('Open a level made with Pixel › Make a level from this tileset'); return; }
  if (!w) {
    w = document.createElement('div'); w.id = 'tilePick'; w.className = 'refwin tilewin';
    w.innerHTML = '<div class="refhead"><b>🗺 Tiles</b><span style="flex:1"></span><button type="button" data-a="close">✕</button></div><canvas class="tilepickcv"></canvas>';
    document.body.appendChild(w); w.querySelector('[data-a=close]').onclick = () => { w.hidden = true; };
    const cv = w.querySelector('canvas');
    cv.onclick = e => { const S = state.tileSheet, r = cv.getBoundingClientRect(), k = cv.width / r.width / (cv._k || 1), tx = Math.floor((e.clientX - r.left) * k / S.ts), ty = Math.floor((e.clientY - r.top) * k / S.ts), cols = Math.floor(S.w / S.ts);
      if (tx < cols && ty < Math.floor(S.h / S.ts)) { PIXEL.tileIdx = ty * cols + tx; tilePickDraw(); if (state.tool !== 'pxtile') selectTool('pxtile'); } };
  }
  w.hidden = false; tilePickDraw();
}
function tilePickDraw() {
  const w = $('#tilePick'), S = state.tileSheet, img = tileImg(); if (!w || w.hidden || !S || !img) return;
  const cv = w.querySelector('canvas'), k = Math.max(1, Math.floor(240 / Math.max(S.w, S.h))); cv._k = k;
  cv.width = S.w * k; cv.height = S.h * k; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0, cv.width, cv.height);
  g.strokeStyle = 'rgba(79,195,255,.6)'; g.lineWidth = 1; for (let x = 0; x <= S.w; x += S.ts) { g.beginPath(); g.moveTo(x * k + 0.5, 0); g.lineTo(x * k + 0.5, cv.height); g.stroke(); } for (let y = 0; y <= S.h; y += S.ts) { g.beginPath(); g.moveTo(0, y * k + 0.5); g.lineTo(cv.width, y * k + 0.5); g.stroke(); }
  const cols = Math.floor(S.w / S.ts), i = PIXEL.tileIdx || 0; g.strokeStyle = '#e0a06a'; g.lineWidth = 3; g.strokeRect((i % cols) * S.ts * k + 1.5, Math.floor(i / cols) * S.ts * k + 1.5, S.ts * k - 3, S.ts * k - 3);
}
function pxTilePut(x, y, erase) {
  const S = state.tileSheet, img = tileImg(); if (!S || !PXS) return;
  const ts = S.ts, { tx, ty } = pxTileAt(x, y, ts), key = tx + ',' + ty; if (PXS.done.has(key)) return; PXS.done.add(key);
  const [lx, ly] = pxMapped(tx * ts + 0.5, ty * ts + 0.5), g = PXS.t.ctx, cols = Math.floor(S.w / ts), i = PIXEL.tileIdx || 0;
  if (lx < 0 || ly < 0 || lx >= PXS.t.cel.width || ly >= PXS.t.cel.height) return;
  g.clearRect(lx, ly, ts, ts);
  if (!erase && img) { g.imageSmoothingEnabled = false; g.drawImage(img, (i % cols) * ts, Math.floor(i / cols) * ts, ts, ts, lx, ly, ts, ts); }
  const b = PXS.box; b[0] = Math.min(b[0], lx); b[1] = Math.min(b[1], ly); b[2] = Math.max(b[2], lx + ts); b[3] = Math.max(b[3], ly + ts);
}
const PX_TILE = {
  ddDown(o) { if (!state.tileSheet) { toast('The Tile stamp works in a level: Pixel › Make a level from this tileset'); return; } if (!pxBegin(o)) return; PXS.erase = !!o.alt; pxTilePut(o.x0, o.y0, PXS.erase); },
  ddMove(o) { if (PXS) pxTilePut(o.x1, o.y1, PXS.erase); },
  ddEnd() { pxCommit(); },
  props(body) { hint(body, 'Choose a tile in the tile picker (Pixel › 🗺 Tile picker), then tap or drag to place it on the grid. Alt-drag erases tiles.'); const b = document.createElement('button'); b.textContent = '🗺 Show the tile picker'; b.onclick = () => tilePick(true); body.appendChild(b); }
};
function installPixel2() {
  TOOLDEF.pxtile = { name: 'Tile stamp (levels)', kind: 'dragdraw', icon: 'rect', ...PX_TILE };
  if (!settings.pxtile) settings.pxtile = {};
  if (typeof TOOL_TIPS === 'object') TOOL_TIPS.pxtile = 'Places whole tiles from your tileset on the grid, to build a game level (Alt erases).';
  const G = GROUPS.find(g => g.id === 'pixel'); if (G && !G.subs.includes('pxtile')) G.subs.push('pxtile');
  Object.assign(CMD, { pxSwap: pxSwapDialog, pxTags: pxTagsDialog, pxLevel: () => { if (!state.pixelTile) { toast('Open a game tileset first (Pixel › New game tileset), draw some tiles, then make a level from it'); return; } pxLevelNew(); }, tilePick: () => tilePick() });
  const M = MENUS.find(m => m[0] === 'Pixel');
  if (M && !M[1].some(x => Array.isArray(x) && x[1] === 'pxSwap')) {
    const i = M[1].findIndex(x => Array.isArray(x) && x[1] === 'tilePreview');
    M[1].splice(i + 1, 0, ['🔁 Swap colours…', 'pxSwap'], ['🏷 Animation tags…', 'pxTags'], ['🗺 Make a level from this tileset…', 'pxLevel'], ['🗺 Tile picker', 'tilePick']);
  }
  hookAfter('refreshAll', () => { if (!state.tileSheet) { const w = $('#tilePick'); if (w) w.hidden = true; } else tilePickDraw(); }, 55);
}
