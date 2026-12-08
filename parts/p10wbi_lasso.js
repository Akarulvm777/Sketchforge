/* ---------- Lasso eraser + Recolour part (3.19) ----------
   eraselasso (Eraser group, kind 'lassofill', so p05 draws the loop): lassoFill(pts, 'eraselasso') is routed here and
   erases everything inside the loop on the active layer (layer space via localMapper, limited to the selection), one undo step.
   fillpart "Recolour part" (Fill group, dragdraw): click a line / shape → partMask (p10wbh) on the active cel →
   recolorPixels (pure) paints it the main colour, alpha kept; "Keep shading" keeps the light / dark differences. One undo step. */
const RECOL = { shade: true, same: 'auto' }; // same (3.20): 'auto' = same-colour area on a Flats layer (auto-flat), 'on', 'off'

/* pure (3.20): the area of the same colour around (sx, sy), 4 neighbours, transparent pixels never join.
   data = RGBA; tol = 0..255 per channel. Returns { mask (Uint8 0/1), n, box } or null */
function sameColourMask(data, w, h, sx, sy, tol = 8) {
  sx = Math.round(sx); sy = Math.round(sy); if (sx < 0 || sy < 0 || sx >= w || sy >= h) return null;
  const s = sy * w + sx, r = data[s * 4], g = data[s * 4 + 1], b = data[s * 4 + 2]; if (data[s * 4 + 3] < 8) return null;
  const ok = i => data[i * 4 + 3] >= 8 && Math.abs(data[i * 4] - r) <= tol && Math.abs(data[i * 4 + 1] - g) <= tol && Math.abs(data[i * 4 + 2] - b) <= tol;
  const mask = new Uint8Array(w * h), st = [s]; mask[s] = 1; let n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
  while (st.length) { const i = st.pop(), x = i % w, y = (i - x) / w; n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && !mask[j] && ok(j)) { mask[j] = 1; st.push(j); } }
  return { mask, n, box: { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 } };
}
const isFlatsLayer = l => !!(l && (l.flats || /^Flats\b/.test(l.name || '')));

/* pure: data = RGBA (Uint8ClampedArray), mask = Uint8 per pixel, rgb = [r, g, b]. keepShade: each pixel keeps its
   brightness difference from the part's average brightness. Alpha is never changed. Returns the number of pixels changed. */
function recolorPixels(data, mask, rgb, keepShade) {
  let sum = 0, n = 0;
  if (keepShade) for (let i = 0; i < mask.length; i++) if (mask[i] && data[i * 4 + 3]) { const j = i * 4; sum += data[j] * 0.299 + data[j + 1] * 0.587 + data[j + 2] * 0.114; n++; }
  const mean = n ? sum / n : 0; let c = 0;
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i]) continue; const j = i * 4; if (!data[j + 3]) continue;
    const d = keepShade ? data[j] * 0.299 + data[j + 1] * 0.587 + data[j + 2] * 0.114 - mean : 0;
    for (let k = 0; k < 3; k++) data[j + k] = Math.max(0, Math.min(255, Math.round(rgb[k] + d)));
    c++;
  }
  return c;
}

function lassoErase(pts) {
  const layer = canPaint(); if (!layer) return;
  const t = acquireCel(layer), lm = localMapper(layer);
  const mp = pts.map(p => lm.map(p[0], p[1])), xs = mp.map(p => p[0]), ys = mp.map(p => p[1]);
  const b = clampBox(Math.min(...xs) - 2, Math.min(...ys) - 2, Math.max(...xs) + 3, Math.max(...ys) + 3);
  if (!b || mp.length < 3) { releaseCel(t); return; }
  const poly = makeCanvas(b.w, b.h), pg = poly.getContext('2d');
  pg.fillStyle = '#000'; pg.beginPath();
  mp.forEach((p, i) => i ? pg.lineTo(p[0] - b.x, p[1] - b.y) : pg.moveTo(p[0] - b.x, p[1] - b.y)); pg.closePath(); pg.fill();
  if (sel.active && lm.ident) { pg.globalCompositeOperation = 'destination-in'; pg.drawImage(sel.mask, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h); }
  const before = crop(t.cel, b);
  t.ctx.save(); t.ctx.globalCompositeOperation = 'destination-out'; t.ctx.drawImage(poly, b.x, b.y); t.ctx.restore();
  pushHistory(celEntry(t, b, before, crop(t.cel, b)));
  afterEdit();
}

function recolorPart(o) {
  const l = activeLayer(); if (!sepLayerOk(l)) return;
  const kc = sepCel(l); if (!kc || !kc.c) { toast('Nothing drawn on this frame'); return; }
  const fwd = layerMat(l, state.frame), inv = fwd && invMat(fwd), q = inv ? applyMat(inv, o.x0, o.y0) : [o.x0, o.y0];
  const w = state.w, h = state.h, d0 = kc.c.getContext('2d').getImageData(0, 0, w, h).data, a = new Uint8Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d0[i * 4 + 3];
  const same = RECOL.same === 'on' || (RECOL.same === 'auto' && isFlatsLayer(l));
  const r = same ? sameColourMask(d0, w, h, q[0], q[1]) : partMask(a, w, h, q[0], q[1], 0);
  if (!r) { toast('Click on a line or a shape of the active layer'); return; }
  const t = acquireCel(l), b = r.box, g = t.ctx, im = g.getImageData(b.x, b.y, b.w, b.h), m = new Uint8Array(b.w * b.h);
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) m[y * b.w + x] = r.mask[(b.y + y) * w + b.x + x];
  const hx = state.color.replace('#', ''), rgb = [0, 2, 4].map(i => parseInt(hx.substr(i, 2), 16));
  const before = crop(t.cel, b);
  recolorPixels(im.data, m, rgb, RECOL.shade);
  g.putImageData(im, b.x, b.y);
  pushHistory(celEntry(t, b, before, crop(t.cel, b)));
  addRecent(state.color); afterEdit();
}

function installLassoPlus() {
  RECOL.shade = prefs.get('recolor.shade', '1') !== '0'; RECOL.same = prefs.get('recolor.same', 'auto');
  TOOLDEF.eraselasso = { name: 'Lasso eraser', kind: 'lassofill', icon: 'eraser' };
  TOOLDEF.fillpart = { name: 'Recolour part', kind: 'dragdraw', icon: 'fill', ddDown: () => {}, ddEnd: recolorPart,
    props: body => {
      grp(body, 'Recolour part');
      hint(body, 'Click a line or a shape: the whole piece takes the main colour. Nothing outside it changes.');
      const c = document.createElement('label'); c.className = 'check';
      c.innerHTML = `<input type="checkbox" ${RECOL.shade ? 'checked' : ''}> Keep shading (light and dark parts stay)`;
      c.querySelector('input').onchange = e => { RECOL.shade = e.target.checked; prefs.set('recolor.shade', RECOL.shade ? '1' : '0'); };
      body.appendChild(c);
      seg(body, [['auto', 'Auto'], ['on', 'Same colour only'], ['off', 'Whole piece']], RECOL.same, v => { RECOL.same = v; prefs.set('recolor.same', v); });
      hint(body, 'Auto: on a "Flats" layer (🎨 Auto-flat) a click recolours just that colour area; elsewhere the whole connected piece.');
      if (typeof autoFlat === 'function') btns(body, [['🎨 Auto-flat my line art first', autoFlat]]);
    } };
  for (const id of ['eraselasso', 'fillpart']) if (!settings[id]) settings[id] = {};
  const ge = GROUPS.find(x => x.id === 'eraser'); if (ge && !ge.subs.includes('eraselasso')) ge.subs.push('eraselasso');
  const gf = GROUPS.find(x => x.id === 'fill'); if (gf && !gf.subs.includes('fillpart')) gf.subs.push('fillpart');
  const lf0 = lassoFill;
  lassoFill = function (pts, mode) { return mode === 'eraselasso' ? lassoErase(pts) : lf0.apply(this, arguments); };
}
