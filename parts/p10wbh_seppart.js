/* ---------- Separate part (3.18) ----------
   Tool "Separate part" (Auto select group) : click a piece of the drawing on the active layer → every pixel
   connected to it (gaps up to SEP.gap px are jumped) is SELECTED like a selection tool (Shift = add, Alt = remove);
   the selection bar under it (p10sb) has ✂ New layer = sepSelection: the selected pixels are CUT from the layer and put
   on a new layer just above, at the same place (same keyframe transform, parent, pivot, opacity, blend, folder). Layer › "Move selection to new layer" does the same for any
   selection. One undo step (timelineOp; the source cel is replaced by an erased copy, never edited in place). */
const SEP = { gap: 2, mode: 'ink', joint: false }; // joint (3.20, off by default since 3.21): the new part follows the layer it came from and bends at the joint where they touch // mode 3.19: 'ink' = the piece you click; 'area' = the colour area between the lines (all layers)

/* pure: connected ink around (sx, sy). alpha = Uint8 alpha per pixel. Connectivity uses pixels with alpha > thr,
   grown by `gap` px (so small gaps join); the part = every pixel with alpha > 0 inside the reached area.
   A click on empty paper picks the nearest ink within `near` px. Returns { mask (Uint8 0/1), n, box } or null. */
function partMask(alpha, w, h, sx, sy, gap = 2, thr = 16, near = 12) {
  sx = Math.round(sx); sy = Math.round(sy);
  if (sx < 0 || sy < 0 || sx >= w || sy >= h) return null;
  const N = w * h, core = new Uint8Array(N);
  for (let i = 0; i < N; i++) core[i] = alpha[i] > thr ? 1 : 0;
  let s = sy * w + sx;
  if (!core[s]) { // nearest ink
    let best = -1, bd = Infinity;
    for (let y = Math.max(0, sy - near); y <= Math.min(h - 1, sy + near); y++) for (let x = Math.max(0, sx - near); x <= Math.min(w - 1, sx + near); x++) {
      const d = (x - sx) * (x - sx) + (y - sy) * (y - sy); if (d < bd && d <= near * near && core[y * w + x]) { bd = d; best = y * w + x; }
    }
    if (best < 0) return null; s = best;
  }
  // grow the core by `gap` (separable square dilation)
  let grow = core;
  const r = Math.max(0, gap | 0);
  if (r) {
    const tmp = new Uint8Array(N); grow = new Uint8Array(N);
    for (let y = 0; y < h; y++) { const o = y * w; let last = -1e9; for (let x = 0; x < w; x++) { if (core[o + x]) last = x; if (x - last <= r) tmp[o + x] = 1; } last = 1e9; for (let x = w - 1; x >= 0; x--) { if (core[o + x]) last = x; if (last - x <= r) tmp[o + x] = 1; } }
    for (let x = 0; x < w; x++) { let last = -1e9; for (let y = 0; y < h; y++) { if (tmp[y * w + x]) last = y; if (y - last <= r) grow[y * w + x] = 1; } last = 1e9; for (let y = h - 1; y >= 0; y--) { if (tmp[y * w + x]) last = y; if (last - y <= r) grow[y * w + x] = 1; } }
  }
  // flood fill (8 neighbours) over the grown area
  const seen = new Uint8Array(N), st = new Int32Array(N); let sp = 0; st[sp++] = s; seen[s] = 1;
  while (sp) {
    const i = st[--sp], x = i % w, y = (i - x) / w;
    for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= w) continue; const j = yy * w + xx; if (!seen[j] && grow[j]) { seen[j] = 1; st[sp++] = j; } } }
  }
  const mask = new Uint8Array(N); let n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let i = 0; i < N; i++) if (seen[i] && alpha[i] > 0) { mask[i] = 1; n++; const x = i % w, y = (i - x) / w; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return n ? { mask, n, box: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } } : null;
}

function sepLayerOk(l) {
  if (!l) { toast('No layer selected'); return false; }
  if (l.vector || l.textLayer || l.m3d || l.vref || l.adjust) { toast('Separate part works on normal drawing layers'); return false; }
  if (l.locked) { toast('The layer is locked'); return false; }
  if (!l.visible) { toast('Layer is hidden'); return false; }
  return true;
}
function sepCel(l) { const k = keyAt(l, state.frame); return k == null ? null : { k, c: l.cels.get(k) }; }
/* cut `maskCanvas` (alpha = what to take, layer pixel space) out of the active layer onto a new layer above */
function sepApply(maskCanvas, name) {
  const l = activeLayer(), kc = sepCel(l); if (!kc || !kc.c) { toast('Nothing drawn on this frame'); return false; }
  const part = copyCel(kc.c, true), rest = copyCel(kc.c, true);
  const pg = part.getContext('2d'); pg.globalCompositeOperation = 'destination-in'; pg.drawImage(maskCanvas, 0, 0); pg.globalCompositeOperation = 'source-over';
  const rg = rest.getContext('2d'); rg.globalCompositeOperation = 'destination-out'; rg.drawImage(maskCanvas, 0, 0); rg.globalCompositeOperation = 'source-over';
  part._sv = 1; rest._sv = (kc.c._sv || 0) + 1;
  let nl = null;
  const ok = timelineOp(() => {
    l.cels.set(kc.k, rest);
    nl = createLayer(name || 'Part'); nl.cels = new Map([[kc.k, part]]);
    for (const p of ['parent', 'px', 'py', 'opacity', 'blend', 'folder', 'clip']) if (l[p] !== undefined) nl[p] = l[p];
    insertLayerAt(nl, state.layers.indexOf(l) + 1); state.activeId = nl.id;
    if (SEP.joint && typeof autoJoint === 'function' && !(l.parent && +l.parent === nl.id)) { // smart move: linked to its old layer, joint where they touch
      bindAll(state.frame); setLayerParent(nl, l.id); const j = autoJoint(nl, l); if (j) setJointKeep(nl, j[0], j[1]); nl._sepJoint = true;
    }
  });
  if (!ok) return false;
  bindAll(state.frame); refreshAll();
  return nl;
}
/* the selection, drawn in the active layer's pixel space */
function sepSelMask(l) {
  const m = makeCanvas(state.w, state.h), g = m.getContext('2d'), fwd = layerMat(l, state.frame);
  const inv = fwd && invMat(fwd); if (inv) g.setTransform(...inv);
  g.drawImage(sel.mask, 0, 0); return m;
}
let sepCount = 0;
function sepSelection() {
  const l = activeLayer(); if (!sepLayerOk(l)) return;
  if (!sel.active) { toast('Select something first (or use the Separate part tool and click a part)'); return; }
  const nl = sepApply(sepSelMask(l), 'Part ' + (++sepCount));
  if (nl) { if (typeof deselect === 'function') deselect();
    if (nl._sepJoint && TOOLDEF.bonepose) { try { selectGroup('bone'); selectTool('bonepose'); } catch (e) { /* no palette */ } toast('"' + nl.name + '" is on its own layer and bends at the joint (orange dot): drag it to pose it. Bone tool: drag the dot to move the joint.', 6000); }
    else toast('Moved to its own layer: "' + nl.name + '"'); }
}
function sepClick(o) {
  const l = activeLayer(); if (!sepLayerOk(l)) return;
  if (SEP.mode === 'area') return sepAreaClick(o);
  const kc = sepCel(l); if (!kc || !kc.c) { toast('Nothing drawn on this frame'); return; }
  const fwd = layerMat(l, state.frame), inv = fwd && invMat(fwd), q = inv ? applyMat(inv, o.x0, o.y0) : [o.x0, o.y0];
  const w = state.w, h = state.h, d = kc.c.getContext('2d').getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  const r = partMask(a, w, h, q[0], q[1], SEP.gap);
  if (!r) { toast('Click on a line or a shape of the active layer'); return; }
  const m = makeCanvas(w, h), mg = m.getContext('2d'), im = mg.createImageData(w, h);
  for (let i = 0; i < r.mask.length; i++) if (r.mask[i]) im.data[i * 4 + 3] = 255;
  mg.putImageData(im, 0, 0);
  // select the part (like a selection tool): Shift = add another piece, Alt = remove; the bar under it has ✂ New layer
  combineSel(g => { if (fwd) g.setTransform(...fwd); g.drawImage(m, 0, 0); g.setTransform(1, 0, 0, 1, 0, 0); }, o.shift ? 'add' : o.alt ? 'subtract' : 'replace');
  if (!SEP.told) { SEP.told = true; toast('Selected. Press ✂ New layer under it to move it to its own layer (Shift+click = add more pieces).', 4500); }
}
/* 3.19 area mode: the area closed by the lines of every visible layer (like the fill bucket, gaps closed by the
   fill tool's Close gaps setting), grown 1 px so it reaches under the line edge, becomes the selection */
function sepAreaClick(o) {
  const w = state.w, h = state.h, x = Math.round(o.x0), y = Math.round(o.y0);
  if (x < 0 || y < 0 || x >= w || y >= h) return;
  const d = compositeFrame(state.frame).getContext('2d').getImageData(0, 0, w, h).data;
  const r = floodMask(d, w, h, x, y, 12);
  if (!r) { toast('Click inside an area'); return; }
  let n = 0; for (let i = 0; i < r.mask.length; i++) n += r.mask[i];
  if (n > w * h * 0.9) { toast('That area is not closed by lines (or it is the whole page)'); return; }
  const m = makeCanvas(w, h), mg = m.getContext('2d'), im = mg.createImageData(w, h);
  for (let i = 0; i < r.mask.length; i++) if (r.mask[i]) im.data[i * 4 + 3] = 255;
  mg.putImageData(im, 0, 0);
  combineSel(g => { for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) g.drawImage(m, dx, dy); }, o.shift ? 'add' : o.alt ? 'subtract' : 'replace');
}
function installSepPart() {
  SEP.mode = prefs.get('seppart.mode', 'ink') === 'area' ? 'area' : 'ink'; SEP.joint = prefs.get('seppart.joint2', '0') === '1'; // 3.21: off unless asked (a new key, so it is off for everyone again)
  SEP.gap = +prefs.get('seppart.gap', 2) || 0;
  TOOLDEF.seppart = { name: 'Separate part', kind: 'dragdraw', icon: 'selwand', ddDown: () => {}, ddEnd: sepClick,
    props: body => {
      grp(body, 'Separate part');
      hint(body, 'Click a piece of your drawing to select it (Shift+click = add more pieces, Alt+click = remove). Then press ✂ New layer under the selection: it moves to its own layer, at the same place.');
      seg(body, [['ink', 'The piece I click'], ['area', 'Area between lines']], SEP.mode, v => { SEP.mode = v; prefs.set('seppart.mode', v); refreshProps(); });
      if (SEP.mode === 'area') hint(body, 'Area: click inside a shape closed by lines (all layers count). Use it to take a colour area off your colour layer.');
      slider(body, 'Jump gaps', 0, 10, 1, SEP.gap, v => v ? v + 'px' : 'off', v => { SEP.gap = v; prefs.set('seppart.gap', v); });
      const jc = document.createElement('label'); jc.className = 'check'; jc.innerHTML = `<input type="checkbox" ${SEP.joint ? 'checked' : ''}> Bend at a joint (the new part follows its old layer)`;
      jc.querySelector('input').onchange = e => { SEP.joint = e.target.checked; prefs.set('seppart.joint2', SEP.joint ? '1' : '0'); }; body.appendChild(jc);
      btns(body, [['✂ Move selection to new layer', sepSelection]]);
    } };
  if (!settings.seppart) settings.seppart = {};
  const g = GROUPS.find(x => x.id === 'wand'); if (g && !g.subs.includes('seppart')) g.subs.push('seppart');
  CMD.sepSelection = sepSelection;
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && e.key.toLowerCase() === 'x' && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName || '') && !e.target.isContentEditable) { e.preventDefault(); e.stopImmediatePropagation(); sepSelection(); }
  }, true);
  CMD.sepPartTool = () => { selectGroup('wand'); selectTool('seppart'); toast('Click a part of your drawing to select it'); };
  const L = MENUS.find(m => m[0] === 'Layer'); if (L) L[1].push('-', ['✂ Separate a part (click it)', 'sepPartTool'], ['✂ Move selection to new layer', 'sepSelection', 'Ctrl+Shift+X']);
}
