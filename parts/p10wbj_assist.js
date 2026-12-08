/* ---------- Drawing helpers (3.20) ----------
   • Gap closing preview: with the Fill tool and "Close gaps" on, the lines that the fill will add to close gaps are
     shown in red on the canvas (gapBridges, pure: free pixels near the ink with ink on two opposite sides), so you see why a
     fill leaked or stopped before clicking. Cached per frame / layers / gap (GAPV.key); "Show closing lines" = prefs gapview.v1.
   • Stabiliser per brush, remembered: each brush keeps its own Stabilise value (settings[id].smooth, as before) and
     now it is saved (prefs stab.v1 = { toolId: 0..1 }) and restored at start; quick Off / Low / Mid / High buttons.
   • Trace image (Layer › ✏️ Trace image): the active layer's picture → light-blue sketch lines (traceEdges, pure:
     grey + small blur + Sobel, threshold from "Detail", thickened by "Thickness") on a new draft layer "Trace" above
     it, the picture hidden (optional), and an empty "Ink" layer on top, active. One undo step. */
const GAPV = { on: true, key: '', canvas: null, busy: false };
const STAB_LEVELS = [['Off', 0], ['Low', 0.3], ['Mid', 0.55], ['High', 0.8]];

/* pure: ink (0/1 per pixel) → 0/1 per pixel where the gap closing adds a "line": a free pixel near the ink (within
   r = gap / 2) with ink on two OPPOSITE sides close by (left & right, up & down, or the two diagonals) */
function gapBridges(wall, w, h, gap) {
  const r = Math.ceil(gap / 2), out = new Uint8Array(w * h); if (r < 1) return out;
  const d = wallDistance(wall, w, h, r + 2), R = r + 1, RD = Math.max(1, Math.ceil(R / Math.SQRT2));
  const hit = (x, y, dx, dy, n) => { for (let k = 1; k <= n; k++) { const X = x + dx * k, Y = y + dy * k; if (X < 0 || Y < 0 || X >= w || Y >= h) return false; if (wall[Y * w + X]) return true; } return false; };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (wall[i] || d[i] > r) continue;
    if ((hit(x, y, -1, 0, R) && hit(x, y, 1, 0, R)) || (hit(x, y, 0, -1, R) && hit(x, y, 0, 1, R)) ||
        (hit(x, y, -1, -1, RD) && hit(x, y, 1, 1, RD)) || (hit(x, y, 1, -1, RD) && hit(x, y, -1, 1, RD))) out[i] = 1;
  }
  return out;
}
/* pure: RGBA picture → line strength 0..255 per pixel. detail 0..100 (more = more lines), thick px (0 = 1 px lines) */
function traceEdges(data, w, h, detail = 50, thick = 1) {
  const L = new Float32Array(w * h);
  for (let i = 0; i < L.length; i++) { const a = data[i * 4 + 3] / 255; L[i] = (data[i * 4] * 0.299 + data[i * 4 + 1] * 0.587 + data[i * 4 + 2] * 0.114) * a + 255 * (1 - a); }
  const B = new Float32Array(w * h); // 3×3 box blur: less noise
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, n = 0; for (let dy = -1; dy <= 1; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue; for (let dx = -1; dx <= 1; dx++) { const xx = x + dx; if (xx < 0 || xx >= w) continue; s += L[yy * w + xx]; n++; } } B[y * w + x] = s / n; }
  const E = new Uint8Array(w * h), thr = 12 + (100 - detail) * 1.4;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, gx = -B[i - w - 1] - 2 * B[i - 1] - B[i + w - 1] + B[i - w + 1] + 2 * B[i + 1] + B[i + w + 1], gy = -B[i - w - 1] - 2 * B[i - w] - B[i - w + 1] + B[i + w - 1] + 2 * B[i + w] + B[i + w + 1];
    const m = Math.hypot(gx, gy) / 4; if (m > thr) E[i] = Math.min(255, Math.round(140 + (m - thr) * 2));
  }
  const r = Math.max(0, Math.round(thick) - 1); if (!r) return E;
  const O = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let dy = -r; dy <= r; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue; for (let dx = -r; dx <= r; dx++) { const xx = x + dx; if (xx < 0 || xx >= w || dx * dx + dy * dy > r * r + r) continue; const v = E[yy * w + xx]; if (v > m) m = v; } } O[y * w + x] = m; }
  return O;
}

/* ---- gap preview ---- */
function gapSource() {
  const t = state.tool, l = activeLayer();
  if (t === 'fillref' || (t !== 'fillone' && state.fillAll)) return { c: compositeFrame(state.frame, t === 'fillref' ? { onlyRef: true } : undefined), k: 'all' };
  const c = l && celCanvas(l, state.frame); return c ? { c, k: l.id + ':' + (c._sv || 0) } : null;
}
function gapViewWanted() { return GAPV.on && kindOf(state.tool) === 'fill' && state.fillGap > 0 && !(typeof active !== 'undefined' && active); }
function gapCompute() {
  if (!gapViewWanted()) return null;
  const src = gapSource(); if (!src) return null;
  const sv = state.layers.map(l => { const c = celCanvas(l, state.frame); return (c && c._sv) || 0; }).join(',');
  const key = [state.frame, state.fillGap, state.tool, state.fillAll, src.k, sv, state.w, state.h].join('|');
  if (key === GAPV.key) return GAPV.canvas;
  const w = state.w, h = state.h, d = src.c.getContext('2d').getImageData(0, 0, w, h).data, wall = new Uint8Array(w * h);
  for (let i = 0, j = 0; i < wall.length; i++, j += 4) { const a = d[j + 3], lum = d[j] * 0.3 + d[j + 1] * 0.59 + d[j + 2] * 0.11; wall[i] = a > 96 && lum < 200 ? 1 : 0; }
  const br = gapBridges(wall, w, h, state.fillGap);
  let any = false; const cv = makeCanvas(w, h), g = cv.getContext('2d'), im = g.createImageData(w, h);
  for (let i = 0; i < br.length; i++) if (br[i]) { any = true; const j = i * 4; im.data[j] = 255; im.data[j + 1] = 40; im.data[j + 2] = 60; im.data[j + 3] = 230; }
  g.putImageData(im, 0, 0);
  GAPV.key = key; GAPV.canvas = any ? cv : null; GAPV.n = any;
  return GAPV.canvas;
}
function gapOverlay() {
  if (!gapViewWanted()) return;
  const c = gapCompute(); if (!c) return;
  const g = ovl.getContext('2d'), a = docToScreen(0, 0), b = docToScreen(1, 0), e = docToScreen(0, 1);
  g.save(); g.setTransform(b[0] - a[0], b[1] - a[1], e[0] - a[0], e[1] - a[1], a[0], a[1]); g.imageSmoothingEnabled = false; g.globalAlpha = 0.9; g.drawImage(c, 0, 0); g.restore();
}

/* ---- stabiliser per brush ---- */
function stabSave() {
  const o = {}; for (const id of Object.keys(settings)) { const s = settings[id], p = TOOLDEF[id] && TOOLDEF[id].preset; if (s && typeof s.smooth === 'number' && (!p || p.smooth !== s.smooth)) o[id] = Math.round(s.smooth * 100) / 100; }
  prefs.set('stab.v1', JSON.stringify(o));
}
function stabLoad() {
  let o = {}; try { o = JSON.parse(prefs.get('stab.v1', '{}')) || {}; } catch (e) { o = {}; }
  for (const [id, v] of Object.entries(o)) if (settings[id] && typeof v === 'number') settings[id].smooth = clamp(v, 0, 1);
}

/* ---- trace image ---- */
function traceDialog() {
  const l = activeLayer(), c = l && celCanvas(l, state.frame);
  if (!l || !c || l.vector || l.textLayer || l.m3d || l.vref) { toast('Pick the layer with the picture to trace first'); return; }
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'traceDlg';
  d.innerHTML = `<form method="dialog"><h5>✏️ Trace image</h5><p class="muted small" style="margin:0 0 6px">Turns the picture into light-blue sketch lines on a new layer, ready to ink over.</p>
    <canvas class="tracecv" width="300" height="200" style="width:100%;background:#fff;border-radius:6px"></canvas>
    <label class="select"><span>Detail</span><input type="range" id="trD" min="0" max="100" value="50"></label>
    <label class="select"><span>Thickness</span><input type="range" id="trT" min="1" max="4" value="1"></label>
    <label class="check"><input type="checkbox" id="trH" checked> Hide the picture</label>
    <div class="dialog-actions"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="ok" class="primary">Trace</button></div></form>`;
  document.body.appendChild(d);
  const cv = d.querySelector('canvas'), k = Math.min(300 / state.w, 200 / state.h), pw = Math.max(1, Math.round(state.w * k)), ph = Math.max(1, Math.round(state.h * k));
  cv.width = pw; cv.height = ph;
  const small = makeCanvas(pw, ph); small.getContext('2d').drawImage(c, 0, 0, pw, ph);
  const sd = small.getContext('2d').getImageData(0, 0, pw, ph).data;
  const prev = () => { const E = traceEdges(sd, pw, ph, +d.querySelector('#trD').value, 1), g = cv.getContext('2d'), im = g.createImageData(pw, ph);
    for (let i = 0; i < E.length; i++) { im.data[i * 4] = 70; im.data[i * 4 + 1] = 150; im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = E[i]; } g.clearRect(0, 0, pw, ph); g.putImageData(im, 0, 0); };
  d.querySelector('#trD').oninput = prev; prev();
  d.querySelector('[data-a=cancel]').onclick = () => d.remove();
  d.querySelector('[data-a=ok]').onclick = () => { const o = { detail: +d.querySelector('#trD').value, thick: +d.querySelector('#trT').value, hide: d.querySelector('#trH').checked }; d.remove(); traceApply(o); };
  d.showModal(); return d;
}
function traceApply(o = {}) {
  const l = activeLayer(), c = l && celCanvas(l, state.frame); if (!c) return false;
  const w = state.w, h = state.h, src = makeCanvas(w, h), sg = src.getContext('2d'), m = layerMat(l, state.frame);
  if (m) sg.setTransform(...m); sg.drawImage(c, 0, 0); sg.setTransform(1, 0, 0, 1, 0, 0); // what you see, in page space
  const E = traceEdges(sg.getImageData(0, 0, w, h).data, w, h, o.detail == null ? 50 : o.detail, o.thick || 1);
  const out = makeCel(true), og = out.getContext('2d'), im = og.createImageData(w, h);
  for (let i = 0; i < E.length; i++) if (E[i]) { const j = i * 4; im.data[j] = 70; im.data[j + 1] = 150; im.data[j + 2] = 255; im.data[j + 3] = E[i]; }
  og.putImageData(im, 0, 0); out._sv = 1;
  let ink = null;
  timelineOp(() => {
    const at = state.layers.indexOf(l) + 1;
    const tr = createLayer('Trace'); tr.cels = new Map([[state.frame, out]]); tr.draft = true; insertLayerAt(tr, at);
    ink = createLayer('Ink'); insertLayerAt(ink, at + 1); state.activeId = ink.id;
    if (o.hide !== false) l.visible = false;
  });
  bindAll(state.frame); refreshAll();
  toast('Traced ✓ The blue lines are on a draft layer "Trace" (not exported). Ink on the "Ink" layer above it.', 5000);
  return ink;
}

function installAssist() {
  GAPV.on = prefs.get('gapview.v1', '1') !== '0';
  stabLoad();
  hookAfter('drawOverlay', gapOverlay, 55);
  hookAfter('refreshProps', () => {
    const body = $('#propBody'); if (!body) return;
    if (kindOf(state.tool) === 'fill') {
      const c = document.createElement('label'); c.className = 'check';
      c.innerHTML = `<input type="checkbox" ${GAPV.on ? 'checked' : ''}> Show closing lines (red) before filling`;
      c.querySelector('input').onchange = e => { GAPV.on = e.target.checked; prefs.set('gapview.v1', GAPV.on ? '1' : '0'); drawOverlay(); };
      body.appendChild(c);
    }
    const s = settings[state.tool];
    if (kindOf(state.tool) === 'brush' && s && typeof s.smooth === 'number') {
      const row = document.createElement('div'); row.className = 'stabq'; row.title = 'Stabiliser for this brush (remembered)';
      row.innerHTML = '<span class="muted small">Stabiliser:</span> ' + STAB_LEVELS.map(([n, v]) => `<button type="button" data-v="${v}" class="${Math.abs(s.smooth - v) < 0.03 ? 'on' : ''}">${n}</button>`).join('');
      row.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; s.smooth = +b.dataset.v; stabSave(); refreshProps(); };
      const sl = [...body.querySelectorAll('.slider, label')].find(x => /Stabilise/.test(x.textContent));
      if (sl) sl.after(row); else body.appendChild(row);
    }
  });
  // remember the slider too (it writes settings[id].smooth directly)
  document.addEventListener('change', e => { if (e.target.closest && e.target.closest('#propBody')) stabSave(); }, true);
  document.addEventListener('pointerup', e => { if (e.target.closest && e.target.closest('#propBody')) setTimeout(stabSave, 0); }, true);
  CMD.traceImage = traceDialog;
  const L = MENUS.find(m => m[0] === 'Layer'); if (L) L[1].push(['✏️ Trace image (sketch lines)…', 'traceImage']);
}
