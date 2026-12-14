/* ---------- Export image (3.21): many file types, the whole picture or one layer ----------
   File › 🖼 Export image… and the layer menu (right-click / ⋯ on a layer › ⬇ Export this layer…).
   Formats: PNG, JPEG, WebP, AVIF (when the browser can), BMP, TIFF, GIF, ICO, SVG, PDF (+ PSD for the whole file).
   A layer is drawn alone, with its move / scale / effects / mask, on a see-through background.
   The encoders the browser does not have (BMP, TIFF, ICO, SVG, still GIF) are small pure functions below. */
const IMGX = { fmt: 'png', bg: 'auto', scale: 1, q: 0.92, trim: false, split: true };
const IMGX_FMTS = [
  // id, label, extension, mime, keeps see-through, quality slider
  ['png', 'PNG', 'png', 'image/png', true, false],
  ['jpeg', 'JPEG', 'jpg', 'image/jpeg', false, true],
  ['webp', 'WebP', 'webp', 'image/webp', true, true],
  ['avif', 'AVIF', 'avif', 'image/avif', true, true],
  ['bmp', 'BMP', 'bmp', 'image/bmp', true, false],
  ['tiff', 'TIFF', 'tif', 'image/tiff', true, false],
  ['gif', 'GIF', 'gif', 'image/gif', true, false],
  ['ico', 'ICO (icon, up to 256 px)', 'ico', 'image/x-icon', true, false],
  ['svg', 'SVG (picture inside)', 'svg', 'image/svg+xml', true, false],
  ['pdf', 'PDF', 'pdf', 'application/pdf', false, false],
  ['psd', 'PSD (all layers)', 'psd', 'image/vnd.adobe.photoshop', true, false]
];
// quick presets (3.22): file type, box size (the picture fits inside, centred), background, print dpi, cut edges
const IMGX_PRESETS = [
  ['insta', 'Instagram post', 'jpeg', 1080, 1080, 'white'], ['story', 'Story / TikTok', 'jpeg', 1080, 1920, 'white'],
  ['xpost', 'X / Twitter post', 'jpeg', 1600, 900, 'white'], ['yt', 'YouTube thumbnail', 'jpeg', 1280, 720, 'white'],
  ['wall', 'Phone wallpaper', 'jpeg', 1170, 2532, 'white'], ['sticker', 'Sticker 512 px', 'png', 512, 512, 'none', 0, true],
  ['emoji', 'Emoji 128 px', 'png', 128, 128, 'none', 0, true], ['a4', 'Print A4 (300 dpi)', 'pdf', 2480, 3508, 'white', 300]
];
const imgxPreset = id => IMGX_PRESETS.find(p => p[0] === id) || null;
/* pure: a w × h picture fitted inside W × H, centred */
function fitBox(w, h, W, H) { const k = Math.min(W / w, H / h), cw = Math.max(1, Math.round(w * k)), ch = Math.max(1, Math.round(h * k)); return { x: Math.round((W - cw) / 2), y: Math.round((H - ch) / 2), w: cw, h: ch }; }
const imgxFmt = id => IMGX_FMTS.find(f => f[0] === id) || IMGX_FMTS[0];
const imgxCan = type => { try { return makeCanvas(2, 2).toDataURL(type).startsWith('data:' + type); } catch (e) { return false; } };

/* ---- pure encoders ---- */
/* 32-bit BMP with alpha (BITMAPV4HEADER, bottom-up rows, BGRA) */
function bmpEncode(rgba, w, h) {
  const px = w * h * 4, off = 14 + 108, out = new Uint8Array(off + px), v = new DataView(out.buffer);
  out[0] = 66; out[1] = 77; v.setUint32(2, off + px, true); v.setUint32(10, off, true);
  v.setUint32(14, 108, true); v.setInt32(18, w, true); v.setInt32(22, h, true); v.setUint16(26, 1, true); v.setUint16(28, 32, true);
  v.setUint32(30, 3, true); v.setUint32(34, px, true); v.setInt32(38, 2835, true); v.setInt32(42, 2835, true);
  v.setUint32(54, 0x00FF0000, true); v.setUint32(58, 0x0000FF00, true); v.setUint32(62, 0x000000FF, true); v.setUint32(66, 0xFF000000, true);
  v.setUint32(70, 0x73524742, true); // 'sRGB'
  for (let y = 0; y < h; y++) {
    let s = (h - 1 - y) * w * 4, d = off + y * w * 4;
    for (let x = 0; x < w; x++, s += 4, d += 4) { out[d] = rgba[s + 2]; out[d + 1] = rgba[s + 1]; out[d + 2] = rgba[s]; out[d + 3] = rgba[s + 3]; }
  }
  return out;
}
/* uncompressed RGBA TIFF (little-endian, one strip, unassociated alpha) */
function tiffEncode(rgba, w, h) {
  const tags = [[256, 4, w], [257, 4, h], [258, 3, 4, 'bps'], [259, 3, 1], [262, 3, 2], [273, 4, 0, 'data'], [277, 3, 4], [278, 4, h], [279, 4, w * h * 4], [284, 3, 1], [338, 3, 2]];
  const ifd = 8, bps = ifd + 2 + tags.length * 12 + 4, data = bps + 8, out = new Uint8Array(data + w * h * 4), v = new DataView(out.buffer);
  out[0] = 73; out[1] = 73; v.setUint16(2, 42, true); v.setUint32(4, ifd, true); v.setUint16(ifd, tags.length, true);
  tags.forEach(([tag, type, val, ref], i) => {
    const p = ifd + 2 + i * 12; v.setUint16(p, tag, true); v.setUint16(p + 2, type, true);
    if (ref === 'bps') { v.setUint32(p + 4, 4, true); v.setUint32(p + 8, bps, true); }
    else { v.setUint32(p + 4, 1, true); if (type === 3) v.setUint16(p + 8, ref === 'data' ? data : val, true); else v.setUint32(p + 8, ref === 'data' ? data : val, true); }
  });
  for (let i = 0; i < 4; i++) v.setUint16(bps + i * 2, 8, true);
  out.set(rgba.subarray ? rgba.subarray(0, w * h * 4) : rgba.slice(0, w * h * 4), data);
  return out;
}
/* icon file holding one PNG picture (Windows Vista+ and every browser read it) */
function icoEncode(png, w, h) {
  const out = new Uint8Array(22 + png.length), v = new DataView(out.buffer);
  v.setUint16(2, 1, true); v.setUint16(4, 1, true);
  out[6] = w >= 256 ? 0 : w; out[7] = h >= 256 ? 0 : h; v.setUint16(10, 1, true); v.setUint16(12, 32, true);
  v.setUint32(14, png.length, true); v.setUint32(18, 22, true); out.set(png, 22);
  return out;
}
function svgWrap(dataUrl, w, h) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><image width="${w}" height="${h}" xlink:href="${dataUrl}" href="${dataUrl}"/></svg>\n`;
}
/* the box around everything that is not see-through (null = empty picture) */
function trimBox(rgba, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0, i = y * w * 4 + 3; x < w; x++, i += 4) if (rgba[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
/* size of the saved picture: scale, then made to fit in `max` px (ICO) */
function imgxSize(w, h, scale, max) {
  let W = Math.max(1, Math.round(w * scale)), H = Math.max(1, Math.round(h * scale));
  if (max && (W > max || H > max)) { const k = max / Math.max(W, H); W = Math.max(1, Math.round(W * k)); H = Math.max(1, Math.round(H * k)); }
  return { w: W, h: H };
}
function gifStill(rgba, w, h) {
  const buf = new ByteBuf(); buf.str('GIF89a'); buf.u16(w); buf.u16(h); buf.u8(0x70); buf.u8(0); buf.u8(0);
  gifFrame(buf, rgba, w, h, 0); buf.u8(0x3B); return buf.out().slice();
}

/* ---- pictures ---- */
function imgxCamera(fn) { const on = typeof CAM !== 'undefined' && typeof camOn === 'function' && camOn(); if (on) CAM.export++; try { return fn(); } finally { if (on) CAM.export--; } }
/* only these layers, as they look in the picture (draft / reference layers too when asked for) */
function layersPicture(list, f = state.frame) {
  const keep = new Set(list), saved = state.layers.map(l => l.visible);
  try { state.layers.forEach(l => { l.visible = keep.has(l); }); return compositeFrame(f, { all: true }); }
  finally { state.layers.forEach((l, i) => { l.visible = saved[i]; }); }
}
/* the selected part only (3.22): the picture cut by the selection, then cut to the selection's box */
function selPicture(c) {
  if (!(sel.active && sel.mask)) return c;
  const o = makeCanvas(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0);
  g.globalCompositeOperation = 'destination-in'; g.drawImage(sel.mask, 0, 0);
  const b = sel.bb, x = Math.max(0, Math.floor(b.x)), y = Math.max(0, Math.floor(b.y));
  const w = Math.min(c.width, Math.ceil(b.x + b.w)) - x, h = Math.min(c.height, Math.ceil(b.y + b.h)) - y;
  return w > 0 && h > 0 ? crop(o, { x, y, w, h }) : o;
}
/* target: { layers: [..], sel } or null (the whole picture) → finished canvas for this format */
function imgxRender(target, o) {
  const F = imgxFmt(o.fmt), see = F[4] && o.bg === 'none', P = imgxPreset(o.preset);
  const whole = () => imgxCamera(() => compositeFrame(state.frame, o.bg === 'paper' ? {} : { skipPaper: true }));
  let c = target && target.sel ? selPicture(target.layers && target.from !== 'all' ? layersPicture(target.layers) : compositeFrame(state.frame, o.bg === 'paper' ? {} : { skipPaper: true }))
    : target ? layersPicture(target.layers) : whole();
  if (o.trim) { const b = trimBox(c.getContext('2d').getImageData(0, 0, c.width, c.height).data, c.width, c.height); if (b) c = crop(c, b); }
  const S = P ? { w: P[3], h: P[4] } : imgxSize(c.width, c.height, o.scale || 1, F[0] === 'ico' ? 256 : 0);
  const out = makeCanvas(S.w, S.h), g = out.getContext('2d');
  if (!see) { g.fillStyle = '#ffffff'; g.fillRect(0, 0, S.w, S.h); }
  g.imageSmoothingQuality = 'high'; if (state.pixelArt) g.imageSmoothingEnabled = false; // pixel files stay crisp
  const r = P ? fitBox(c.width, c.height, S.w, S.h) : { x: 0, y: 0, w: S.w, h: S.h };
  g.drawImage(c, r.x, r.y, r.w, r.h);
  return out;
}
const imgxBlob = (cv, type, q) => new Promise((res, rej) => cv.toBlob(b => (b ? res(b) : rej(new Error('Could not make a ' + type + ' file'))), type, q));
async function imgxEncode(cv, o) {
  const F = imgxFmt(o.fmt), w = cv.width, h = cv.height, px = () => cv.getContext('2d').getImageData(0, 0, w, h).data;
  switch (F[0]) {
    case 'png': return imgxBlob(cv, 'image/png');
    case 'jpeg': case 'webp': case 'avif': return imgxBlob(cv, F[3], o.q);
    case 'bmp': return new Blob([bmpEncode(px(), w, h)], { type: F[3] });
    case 'tiff': return new Blob([tiffEncode(px(), w, h)], { type: F[3] });
    case 'gif': return new Blob([gifStill(px(), w, h)], { type: F[3] });
    case 'ico': return new Blob([icoEncode(new Uint8Array(await (await imgxBlob(cv, 'image/png')).arrayBuffer()), w, h)], { type: F[3] });
    case 'svg': return new Blob([svgWrap(cv.toDataURL('image/png'), w, h)], { type: F[3] });
    case 'pdf': { const dpi = o.dpi || state.dpi || 144, jpeg = new Uint8Array(await (await imgxBlob(cv, 'image/jpeg', o.q)).arrayBuffer());
      return new Blob([pdfBuild([{ jpeg, w, h, wPt: w / dpi * 72, hPt: h / dpi * 72 }], state.name || 'Picture')], { type: F[3] }); }
  }
  throw new Error('Unknown format');
}
const imgxSafe = s => String(s || 'picture').replace(/[\\/:*?"<>|]+/g, '_').trim() || 'picture';
function imgxName(target, layer, F) { return imgxSafe(state.name) + (target && target.sel ? ' - part' : layer ? ' - ' + imgxSafe(layer.name) : '') + '.' + F[2]; }
/* make the file(s): one picture, or one per layer in a ZIP */
async function imgxBuild(target, o) {
  const F = imgxFmt(o.fmt);
  if (target && !target.sel && target.layers.length > 1 && o.split) {
    const files = [], used = new Set();
    for (const l of target.layers) {
      let n = imgxName(target, l, F), k = 2; while (used.has(n)) n = imgxName(target, l, F).replace(/(\.\w+)$/, ` ${k++}$1`); used.add(n);
      files.push({ name: n, data: new Uint8Array(await (await imgxEncode(imgxRender({ layers: [l] }, o), o)).arrayBuffer()) });
    }
    return { blob: new Blob([makeZip(files)], { type: 'application/zip' }), name: imgxSafe(state.name) + ' layers.zip' };
  }
  const blob = await imgxEncode(imgxRender(target, o), o);
  return { blob, name: imgxName(target, target && target.layers && target.layers.length === 1 ? target.layers[0] : null, F) };
}

/* ---- the window ---- */
function imgExportDialog(layers, opt = {}) {
  document.querySelectorAll('#imgxDlg').forEach(d => d.remove());
  const isSel = !!(opt.sel && sel.active && sel.mask);
  const target = isSel ? { sel: true, layers: [activeLayer()].filter(Boolean), from: IMGX.from || 'layer' } : layers && layers.length ? { layers } : null;
  const fmts = IMGX_FMTS.filter(f => (f[0] !== 'webp' || imgxCan('image/webp')) && (f[0] !== 'avif' || imgxCan('image/avif')) && (f[0] !== 'psd' || !target));
  if (!fmts.some(f => f[0] === IMGX.fmt)) IMGX.fmt = 'png';
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'imgxDlg';
  const what = isSel ? 'the selected part' : !target ? 'the whole picture' : target.layers.length === 1 ? `the layer “${escHtml(target.layers[0].name)}”` : `${target.layers.length} layers`;
  d.innerHTML = `<form method="dialog"><h5>🖼 Export image</h5><p class="muted small" style="margin:0 0 6px">Saves ${what} (frame ${state.frame + 1}).</p>
    <div class="imgxprev" style="background:repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0 0/16px 16px;border-radius:6px;text-align:center;padding:4px"><canvas style="max-width:100%;max-height:180px"></canvas></div>
    <div class="imgxpre" style="display:flex;flex-wrap:wrap;gap:4px;margin:6px 0"><span class="muted small" style="width:100%">Quick sizes</span>${IMGX_PRESETS.map(p => `<button type="button" class="chip" data-pre="${p[0]}" title="${p[3]} × ${p[4]} px">${p[1]}</button>`).join('')}</div>
    ${isSel ? '<label class="select"><span>Take from</span><select id="imgxFrom"><option value="layer">This layer</option><option value="all">Everything you see</option></select></label>' : ''}
    <label class="select"><span>File type</span><select id="imgxFmt">${fmts.map(f => `<option value="${f[0]}">${f[1]}</option>`).join('')}</select></label>
    <label class="select"><span>Background</span><select id="imgxBg"><option value="none">See-through (transparent)</option><option value="paper">Paper colour</option><option value="white">White</option></select></label>
    <label class="select"><span>Size</span><select id="imgxScale"><option value="preset" hidden>Quick size</option><option value="0.25">25%</option><option value="0.5">50%</option><option value="1">100%</option><option value="2">200%</option><option value="4">400%</option></select></label>
    <label class="select imgxq"><span>Quality</span><input type="range" id="imgxQ" min="0.4" max="1" step="0.02"></label>
    <label class="check"><input type="checkbox" id="imgxTrim"> Cut away empty edges</label>
    ${target && target.layers.length > 1 ? '<label class="check"><input type="checkbox" id="imgxSplit"> One file per layer (in a ZIP)</label>' : ''}
    <p class="muted small imgxinfo" style="margin:4px 0"></p>
    <div class="dialog-actions"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="share" hidden>📤 Share</button><button type="button" data-a="ok" class="primary">Export</button></div></form>`;
  document.body.appendChild(d);
  const $d = s => d.querySelector(s), bgAuto = target ? 'none' : (state.layers.some(l => l.paper && l.visible) ? 'paper' : 'none');
  $d('#imgxFmt').value = IMGX.fmt; $d('#imgxBg').value = IMGX.bg === 'auto' ? bgAuto : IMGX.bg; $d('#imgxScale').value = String(IMGX.scale); $d('#imgxQ').value = IMGX.q; $d('#imgxTrim').checked = IMGX.trim;
  if ($d('#imgxSplit')) $d('#imgxSplit').checked = IMGX.split;
  if ($d('#imgxFrom')) $d('#imgxFrom').value = target.from;
  let preset = null; // a quick preset sets the box size; changing the size drops it
  const setPreset = id => {
    const P = imgxPreset(id); preset = P ? id : null;
    d.querySelectorAll('[data-pre]').forEach(b => b.classList.toggle('on', b.dataset.pre === preset));
    if (P) { if ([...$d('#imgxFmt').options].some(o => o.value === P[2])) $d('#imgxFmt').value = P[2]; if ([...$d('#imgxBg').options].some(o => o.value === P[5])) $d('#imgxBg').value = P[5]; $d('#imgxTrim').checked = !!P[7] || $d('#imgxTrim').checked; $d('#imgxScale').value = 'preset'; }
    else if ($d('#imgxScale').value === 'preset') $d('#imgxScale').value = '1';
  };
  d.querySelectorAll('[data-pre]').forEach(b => { b.onclick = () => { setPreset(preset === b.dataset.pre ? null : b.dataset.pre); sync(); }; });
  if (!target) { const o = $d('#imgxBg option[value=paper]'); if (o && !state.layers.some(l => l.paper)) o.remove(); }
  else $d('#imgxBg option[value=paper]').remove();
  const read = () => ({ preset, dpi: preset && imgxPreset(preset)[6] || 0, fmt: $d('#imgxFmt').value, bg: $d('#imgxBg').value, scale: +$d('#imgxScale').value || 1, q: +$d('#imgxQ').value, trim: $d('#imgxTrim').checked, split: $d('#imgxSplit') ? $d('#imgxSplit').checked : true });
  const sync = () => {
    if (target && target.sel && $d('#imgxFrom')) target.from = $d('#imgxFrom').value;
    const o = read(), F = imgxFmt(o.fmt), psd = o.fmt === 'psd';
    $d('.imgxq').style.display = F[5] || o.fmt === 'pdf' ? '' : 'none';
    for (const id of ['#imgxBg', '#imgxScale', '#imgxTrim']) $d(id).disabled = psd;
    let info = '';
    if (!F[4] && o.bg === 'none') info = F[1] + ' cannot be see-through: a white background is used.';
    if (psd) info = 'PSD keeps every layer, at full size.';
    if (o.fmt === 'ico') info = 'Icons are made to fit in 256 × 256 px.';
    if (!psd) {
      const c = imgxRender(target && !target.sel && target.layers.length > 1 && o.split ? { layers: [target.layers[0]] } : target, o), pv = $d('canvas');
      pv.width = c.width; pv.height = c.height; pv.getContext('2d').drawImage(c, 0, 0);
      info = `${c.width} × ${c.height} px` + (info ? ' · ' + info : '');
    }
    $d('.imgxinfo').textContent = info;
    const sh = $d('[data-a=share]'); sh.hidden = psd || !(typeof canShareFiles === 'function' && canShareFiles(F[3]));
  };
  d.querySelectorAll('select,input').forEach(e => { e.onchange = () => { if (preset && (e.id === 'imgxScale' || (e.id === 'imgxFmt' && e.value !== imgxPreset(preset)[2]))) setPreset(null); sync(); }; });
  const go = async share => {
    const o = read(); Object.assign(IMGX, o, { preset: null, dpi: 0, scale: o.preset ? IMGX.scale : o.scale }); if (target && target.sel) IMGX.from = target.from; prefs.set('imgx.v1', JSON.stringify(IMGX));
    if (o.fmt === 'psd') { d.remove(); exportPSD(); return; }
    const okB = $d('[data-a=ok]'); okB.disabled = true; okB.textContent = 'Working…';
    try {
      const r = await imgxBuild(target, o);
      d.remove();
      if (share && await shareFile(r.blob, r.name, r.name).catch(() => false)) return;
      download(r.blob, r.name); toast('Saved ' + r.name);
    } catch (e) { okB.disabled = false; okB.textContent = 'Export'; toast('Export failed: ' + (e.message || e)); }
  };
  $d('[data-a=cancel]').onclick = () => d.remove();
  $d('[data-a=ok]').onclick = () => go(false);
  $d('[data-a=share]').onclick = () => go(true);
  sync(); d.showModal(); return d;
}
function exportLayerCmd() { const l = activeLayer(); if (!l) return; const list = typeof LSEL !== 'undefined' && LSEL.has(l.id) && typeof ticked === 'function' ? ticked() : [l]; imgExportDialog(list); }

function installImgExport() {
  try { Object.assign(IMGX, JSON.parse(prefs.get('imgx.v1', '{}')) || {}); } catch (e) { /* keep defaults */ }
  CMD.exportImage = () => imgExportDialog(null);
  CMD.exportLayer = exportLayerCmd;
  CMD.exportSelection = () => { if (!sel.active) { toast('Select a part first'); return; } imgExportDialog(null, { sel: true }); };
  const SM = MENUS.find(m => m[0] === 'Select'); if (SM && !SM[1].some(x => Array.isArray(x) && x[1] === 'exportSelection')) SM[1].push(['⬇ Export the selected part as an image…', 'exportSelection']);
  const F = MENUS[0][1];
  if (!F.some(x => Array.isArray(x) && x[1] === 'exportImage')) F.splice(F.findIndex(x => Array.isArray(x) && x[1] === 'exportPNG'), 0, ['🖼 Export image (PNG, JPEG, PDF…)…', 'exportImage']);
  const L = MENUS.find(m => m[0] === 'Layer'); if (L && !L[1].some(x => Array.isArray(x) && x[1] === 'exportLayer')) L[1].push(['⬇ Export this layer as an image…', 'exportLayer']);
  // right-click / ⋯ on a layer
  const lm0 = layerMenu;
  layerMenu = function (x, y, l) {
    lm0.apply(this, arguments);
    const pop = document.querySelector('.lpop'); if (!pop) return;
    const list = LSEL.has(l.id) ? ticked() : [l];
    const b = document.createElement('button'); b.type = 'button'; b.className = 'imgxitem';
    b.textContent = list.length > 1 ? `⬇ Export ${list.length} layers as images…` : '⬇ Export this layer…';
    b.onclick = e => { e.stopPropagation(); document.querySelectorAll('.lpop').forEach(p => p.remove()); imgExportDialog(list); };
    const first = pop.querySelector('hr, .sep'); pop.insertBefore(b, first ? first.nextSibling : pop.firstChild);
    popKeepOnScreen(pop);
  };
}
function popKeepOnScreen(pop) {
  const r = pop.getBoundingClientRect(), W = innerWidth, H = innerHeight;
  if (r.bottom > H - 4) pop.style.top = Math.max(4, H - 4 - r.height) + 'px';
  if (r.right > W - 4) pop.style.left = Math.max(4, W - 4 - r.width) + 'px';
}
