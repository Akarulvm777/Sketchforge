/* ---------- Layer panel, more (3.22) ----------
   - a small bar above the list: 🔍 find a layer by name, and the thumbnail size (S / M / L, prefs lthumb.v1)
   - 🔒 on a folder locks / unlocks all its layers
   - ⤓ Merge on the ticked-layers bar (and Layer › Merge ticked layers): the ticked layers that are shown become one
     layer (the lowest one keeps its name, opacity and place), one undo step                                      */
const LPLUS = { find: '', thumb: 'm' };
const LTHUMB = { s: 28, m: 40, l: 72 };
const lthumbW = k => LTHUMB[k] || LTHUMB.m;                          // pure
const layerMatch = (name, q) => !q || String(name || '').toLowerCase().includes(String(q).toLowerCase().trim()); // pure
function layerThumbW() { return lthumbW(LPLUS.thumb); }
function layerFind() { return LPLUS.find.toLowerCase().trim(); }
function folderLock(f) {
  const mem = state.layers.filter(l => l.folder === f), lock = !mem.every(l => l.locked);
  for (const l of mem) l.locked = lock;
  renderLayers(); renderTimeline();
  toast(lock ? `Folder “${f.name}” locked` : `Folder “${f.name}” unlocked`);
}
function mergeLayers(list) {
  list = (list || []).slice().sort((a, b) => state.layers.indexOf(a) - state.layers.indexOf(b));
  const shown = list.filter(l => l.visible);
  if (shown.length < 2) { toast('Tick at least two shown layers to merge'); return false; }
  if (shown.some(l => l.m3d || l.vref || l.adjust || l.textLayer || l.vector)) { toast('3D, video, adjustment, text and vector layers cannot be merged (rasterize them first)'); return false; }
  const hasXf = l => Array.from(l.cels.values()).some(c => c._xf && (c._xf.tween || !isIdentP(c._xf) || c._xf.alpha !== 1));
  if (shown.some(l => hasXf(l) || l.parent)) { toast('Bake transforms and remove tweens / bones before merging'); return false; }
  const lo = shown[0], ups = shown.slice(1);
  timelineOp(() => {
    const keys = new Set(); for (const l of shown) for (const k of l.cels.keys()) keys.add(k);
    const out = new Map();
    for (const k of keys) {
      const c = makeCel(true), g = c.getContext('2d'), a = celCanvas(lo, k);
      if (a) g.drawImage(a, 0, 0);
      for (const up of ups) {
        const b = celCanvas(up, k); if (!b) continue;
        g.save();
        if (isCustomBlend(up.blend)) { const t = makeCel(true), tg = t.getContext('2d'); tg.globalAlpha = up.opacity; tg.drawImage(b, 0, 0); blendCustom(g, t, up.blend, null, up); }
        else { g.globalAlpha = up.opacity; g.globalCompositeOperation = canvasBlend(up.blend); g.drawImage(b, 0, 0); }
        g.restore();
      }
      c._sv = (c._sv || 0) + 1; out.set(k, c);
    }
    lo.cels = out;
    for (const up of ups) state.layers.splice(state.layers.indexOf(up), 1);
    state.activeId = lo.id;
  });
  LSEL.clear(); renderLayers();
  toast(`${shown.length} layers merged into “${lo.name}”` + (list.length > shown.length ? ' (hidden ones were left as they are)' : ''));
  return true;
}
function layerToolsRender() {
  const list = $('#layerList'); if (!list) return;
  let bar = $('#layerTools');
  if (!bar) {
    bar = document.createElement('div'); bar.id = 'layerTools';
    bar.innerHTML = `<input type="search" id="layerFind" placeholder="Find a layer…" autocomplete="off"><button type="button" class="mini" data-a="thumb" title="Thumbnail size"></button>`;
    list.before(bar);
    const inp = bar.querySelector('#layerFind');
    inp.oninput = () => { LPLUS.find = inp.value; renderLayers(); };
    inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') { inp.value = ''; LPLUS.find = ''; renderLayers(); inp.blur(); } };
    bar.querySelector('[data-a=thumb]').onclick = () => { LPLUS.thumb = { s: 'm', m: 'l', l: 's' }[LPLUS.thumb] || 'm'; prefs.set('lthumb.v1', LPLUS.thumb); layerToolsRender(); renderLayers(); };
  }
  bar.querySelector('[data-a=thumb]').textContent = { s: 'S', m: 'M', l: 'L' }[LPLUS.thumb] || 'M';
}
function installLayerPlus() {
  LPLUS.thumb = prefs.get('lthumb.v1', 'm');
  CMD.mergeTicked = () => mergeLayers(ticked().length ? ticked() : []);
  CMD.findLayer = () => { layerToolsRender(); const i = $('#layerFind'); if (i) i.focus(); };
  const L = MENUS.find(m => m[0] === 'Layer');
  if (L && !L[1].some(x => Array.isArray(x) && x[1] === 'mergeTicked')) {
    const at = L[1].findIndex(x => Array.isArray(x) && x[1] === 'layerMerge');
    L[1].splice(at + 1, 0, ['⤓ Merge ticked layers', 'mergeTicked'], ['🔍 Find a layer', 'findLayer']);
  }
  layerToolsRender();
}
