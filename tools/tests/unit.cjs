// Unit tests: small, fast checks of the app's pure functions (maths, file formats, shape recognition, blending…).
// They run inside the real app in a headless browser, so they test exactly the code that ships.
//   node tools/tests/unit.cjs            (part of `npm test`)
// Each test is a function run in the page; it returns true, or a string / object describing what went wrong.
const H = require('../e2e/harness.cjs');
const path = require('path');

const TESTS = {
  'clamp and colour helpers': () => clamp(5, 0, 3) === 3 && clamp(-1, 0, 3) === 0 && hexToRgb('#ff8000').join() === '255,128,0' && rgbToHex(255, 128, 0) === '#ff8000',

  'blend formulas (custom modes)': () => {
    const n = v => Math.round(v * 1000) / 1000, F = BLEND_FN, bad = [];
    const cases = [['linear-burn', 0.6, 0.7, 0.3], ['linear-burn', 0.2, 0.3, 0], ['subtract', 0.8, 0.3, 0.5], ['subtract', 0.2, 0.5, 0],
      ['add', 0.5, 0.3, 0.8], ['add', 0.8, 0.5, 1], ['linear-light', 0.5, 0.75, 1], ['linear-light', 0.5, 0.25, 0],
      ['pin-light', 0.8, 0.2, 0.4], ['pin-light', 0.2, 0.8, 0.6], ['hard-mix', 0.6, 0.5, 1], ['hard-mix', 0.4, 0.5, 0],
      ['divide', 0.5, 1, 0.5], ['divide', 0.25, 0.5, 0.5], ['divide', 0.5, 0, 1], ['divide', 0, 0, 0], ['glow-dodge', 0.5, 0, 0.5]];
    for (const [m, b, s, want] of cases) if (n(F[m](b, s)) !== want) bad.push(`${m}(${b}, ${s}) = ${n(F[m](b, s))}, want ${want}`);
    return bad.length ? bad : true;
  },

  'blend mode list: 28 modes, each named and drawable': () => {
    const bad = BLENDS.filter(b => !BLEND_LABEL[b] || (isCustomBlend(b) && !BLEND_FN[b] && b !== 'darker-color' && b !== 'lighter-color'));
    return BLENDS.length === 28 && BLENDS[0] === 'normal' && !bad.length ? true : { n: BLENDS.length, bad };
  },

  'screen preview uses the nearest native mode for custom modes': () => !isCustomBlend('multiply') && isCustomBlend('linear-burn') &&
    cssBlend('multiply') === 'multiply' && cssBlend('linear-burn') !== 'linear-burn' && cssBlend(undefined) === 'normal' && canvasBlend('add') === 'source-over',

  'blendCustom: Add of two half greys is white': () => {
    const a = makeCanvas(4, 4), b = makeCanvas(4, 4);
    for (const c of [a, b]) { const g = c.getContext('2d'); g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, 4, 4); }
    blendCustom(a.getContext('2d'), b, 'add');
    const d = a.getContext('2d').getImageData(1, 1, 1, 1).data;
    return d[0] >= 254 && d[3] === 255 ? true : [...d];
  },

  'pen pressure: dragged curve wins over sensitivity (pressureShape)': () => {
    const g = { min: 0, max: 1, gamma: 2 }, c = { min: 0, max: 1, gamma: 2, curve: [[0, 0], [0.5, 0.9], [1, 1]] };
    return Math.abs(pressureShape(0.5, g) - 0.25) < 1e-9 && Math.abs(pressureShape(0.5, c) - 0.9) < 1e-9 && pressureShape(0, c) === 0.01 && pressureShape(2, c) === 1;
  },
  'every drawing tool shows a sample preview (toolPreview)': () => {
    const skip = new Set(['hand', 'rotate', 'zoom']), miss = [];
    for (const g of GROUPS) for (const id of (g.subs || [])) if (!skip.has(id) && !(toolPreview(id) || kindOf(id) === 'brush' || TOOLDEF[id].stops)) miss.push(id);
    return miss.length ? 'no preview: ' + miss.join(', ') : true;
  },
  'import window percentages (impwPct)': () => impwPct(null) === 0 && impwPct('read') === 15 && impwPct('place') === 55 && impwPct('prev') === 100,
  'languages: detection, split, table rows (langDetect, i18nSplit, i18nTable)': () => {
    const bad = I18N_ROWS.split('\n').filter(r => r.split('|').length !== I18N_LANGS.length);
    if (bad.length) return 'rows without 9 columns: ' + bad.slice(0, 3).join(' / ');
    const keys = I18N_ROWS.split('\n').map(r => r.split('|')[0]), dup = keys.filter((k, i) => keys.indexOf(k) !== i);
    if (dup.length) return 'same English text twice: ' + dup.join(', ');
    const sp = i18nSplit('🏠 Start screen…'), th = i18nTable(I18N_ROWS, 'th');
    return langDetect(['th-TH', 'en']) === 'th' && langDetect(['xx', 'pt-BR']) === 'pt' && langDetect(['nl']) === 'en' &&
      sp[0] === '🏠 ' && sp[1] === 'Start screen' && sp[2] === '…' && th.get('File') === 'ไฟล์' && i18nTable(I18N_ROWS, 'en').size === 0;
  },
  'Clip Studio .clip: timing, tiles, layer colour (clipKeys, clipTileRGBA, clipLayerColor, clipAttr, clipBlocks)': () => {
    // two clips: the second's own timing starts at 5; a clip squeezed into half its length keeps all its drawings
    const k = clipKeys([{ ts: 0, te: 12, ls: 0, le: 12, frames: [0, 6], tags: ['A', 'B'] }, { ts: 20, te: 30, ls: 5, le: 15, frames: [5], tags: ['C'] }]);
    if (JSON.stringify(k) !== JSON.stringify([[0, 'A'], [6, 'B'], [12, null], [20, 'C'], [30, null]])) return 'keys ' + JSON.stringify(k);
    const k2 = clipKeys([{ ts: 0, te: 10, ls: 0, le: 20, frames: [0, 10, 18], tags: ['x', 'y', 'z'] }]);
    if (JSON.stringify(k2) !== JSON.stringify([[0, 'x'], [5, 'y'], [9, 'z'], [10, null]])) return 'squeezed ' + JSON.stringify(k2);
    const raw = new Uint8Array(65536 * 5); raw[0] = 200; raw.set([10, 20, 30, 255], 65536); // alpha, then B G R A
    const t = clipTileRGBA(raw); if (t[0] !== 30 || t[1] !== 20 || t[2] !== 10 || t[3] !== 200) return 'tile ' + [...t.slice(0, 4)];
    const c = clipLayerColor(new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 128]), [40, 120, 230], [255, 255, 255]);
    if (c.join() !== '40,120,230,255,255,255,255,128') return 'layer colour ' + c.join();
    const name = [...'Parameter'].flatMap(ch => [0, ch.charCodeAt(0)]), attr = new Uint8Array([1, 2, ...name, 0, 0, 2, 88, 0, 0, 1, 144, 0, 0, 0, 3, 0, 0, 0, 2]);
    const a = clipAttr(attr); if (a.W !== 600 || a.H !== 400 || a.bx !== 3 || a.by !== 2) return 'attr ' + JSON.stringify(a);
    const nm = [...'BlockDataBeginChunk'].flatMap(ch => [0, ch.charCodeAt(0)]), body = [0, 0, 0, 7, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 6, 2, 0, 0, 0, 9, 9];
    const rec = [0, 0, 0, 19, ...nm, ...body], blk = new Uint8Array([0, 0, 0, rec.length + 4, ...rec, 0, 0, 0, 11]);
    const b = clipBlocks(blk); return b.length === 1 && b[0].idx === 7 && b[0].z.length === 2 && b[0].z[0] === 9 || 'blocks ' + JSON.stringify(b);
  },
  'text layer click (textHit)': () => textHit({ x: 10, y: 10, w: 100, h: 40 }, 50, 30) && textHit({ x: 10, y: 10, w: 100, h: 40 }, 4, 6) && !textHit({ x: 10, y: 10, w: 100, h: 40 }, 200, 30) && !textHit(null, 1, 1),
  'adjustment layers (adjLUT, adjApply)': () => {
    const inv = adjApply(new Uint8ClampedArray([10, 200, 30, 255]), adjDefaults('invert')); if (inv.join() !== '245,55,225,255') return 'invert ' + inv.join();
    const lv = adjLUT({ ...adjDefaults('levels'), lo: 50, hi: 200 }); if (lv[50] !== 0 || lv[200] !== 255 || lv[125] < 120 || lv[125] > 135) return 'levels ' + [lv[50], lv[125], lv[200]];
    const th = adjApply(new Uint8ClampedArray([200, 200, 200, 255, 20, 20, 20, 255]), adjDefaults('threshold')); if (th.join() !== '255,255,255,255,0,0,0,255') return 'threshold ' + th.join();
    const po = adjLUT({ kind: 'posterize', n: 2 }); return (po[100] === 0 && po[200] === 255) || 'posterize';
  },
  'layer border offsets (fxRing)': () => { const r = fxRing(10); return r.length >= 16 && r.every(([x, y]) => Math.hypot(x, y) <= 10.001) && r.some(([x, y]) => Math.hypot(x, y) > 9.99) || 'ring ' + r.length; },
  'reference window zoom keeps the point under the cursor (refZoomAt)': () => { const v = refZoomAt({ z: 1, x: 10, y: 20 }, 2, 110, 120); return v.z === 2 && (110 - v.x) / v.z === 100 && (120 - v.y) / v.z === 100 || JSON.stringify(v); },
  'key names (keyCombo)': () => {
    const k = o => keyCombo({ ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, ...o });
    return k({ key: 'k' }) === 'K' && k({ key: 'K', shiftKey: true }) === 'Shift+K' && k({ key: 'z', ctrlKey: true }) === 'Ctrl+Z' && k({ key: 'F5', altKey: true }) === 'Alt+F5' && k({ key: '?', shiftKey: true }) === '?' && k({ key: 'Shift', shiftKey: true }) === null && k({ key: ' ' }) === 'Space' || 'combos';
  },
  'PDF writer (pdfBuild): pages, sizes, cross-reference table': () => {
    const u = pdfBuild([{ jpeg: new Uint8Array([255, 216, 255, 217]), w: 2, h: 3, wPt: 100, hPt: 150 }, { jpeg: new Uint8Array([255, 216, 255, 217]), w: 2, h: 3, wPt: 100, hPt: 150 }], 'T');
    const t = new TextDecoder('latin1').decode(u);
    if (!t.startsWith('%PDF-1.4') || !t.includes('/Count 2') || !t.includes('/MediaBox [0 0 100 150]') || !t.trim().endsWith('%%EOF')) return 'structure';
    const xref = +/startxref\n(\d+)/.exec(t)[1]; if (!t.slice(xref).startsWith('xref')) return 'startxref';
    const offs = t.slice(xref).split('\n').slice(3).filter(l => / 00000 n /.test(l)).map(l => +l.slice(0, 10));
    return offs.every((o, i) => t.slice(o).startsWith((i + 1) + ' 0 obj')) || 'offsets';
  },
  'curve and concentric rulers (curveSmooth, curveNearest, concApply)': () => {
    const c = curveSmooth([[0, 0], [10, 0], [20, 0], [30, 0], [40, 0]], 5); if (c.length !== 9 || Math.abs(c[4][0] - 20) > 0.01) return 'smooth ' + JSON.stringify(c);
    const n = curveNearest([[0, 0], [100, 0]], 30, 12); if (n.x !== 30 || n.y !== 0 || n.d !== 12) return 'nearest ' + JSON.stringify(n);
    const C = { cx: 0, cy: 0, rx: 2, ry: 1 }, k = concScale(C, 4, 0), p = concApply(C, k, 0, 5);
    return k === 2 && Math.abs(p.x) < 1e-9 && Math.abs(p.y - 2) < 1e-9 || 'conc ' + JSON.stringify(p);
  },
  'animation camera (camAt, camMatrix)': () => {
    const cam = { keys: [[0, { x: 100, y: 50, z: 1, rot: 0 }], [10, { x: 300, y: 50, z: 4, rot: 90 }]] };
    const a = camAt(cam, 5, 400, 100); if (Math.round(a.x) !== 200 || Math.abs(a.z - 2) > 1e-9 || a.rot !== 45) return 'mid ' + JSON.stringify(a);
    if (camAt(cam, -3, 400, 100).x !== 100 || camAt(cam, 20, 400, 100).x !== 300 || camAt(null, 3, 400, 100).x !== 200) return 'ends';
    const m = camMatrix({ x: 100, y: 50, z: 2, rot: 0 }, 400, 100), p = [m[0] * 100 + m[2] * 50 + m[4], m[1] * 100 + m[3] * 50 + m[5]];
    return p[0] === 200 && p[1] === 50 && m[0] === 2 || 'matrix ' + p;
  },
  'brush textures (texMore, texAdjust)': () => {
    for (const [id] of TEX_MORE) { const v = texMore(id, 64); if (!v || v.length !== 4096) return 'missing ' + id; let mn = 1, mx = 0; for (const x of v) { mn = Math.min(mn, x); mx = Math.max(mx, x); } if (mx - mn < 0.2 || mn < 0 || mx > 1) return 'flat ' + id + ' ' + mn + '..' + mx; }
    const a = texAdjust(new Float32Array([0.25, 0.75]), 0, 0, true); if (a[0] !== 0.75 || a[1] !== 0.25) return 'invert';
    const c = texAdjust(new Float32Array([0.25, 0.75]), 50, 0, false); if (!(c[0] === 0 && c[1] === 1)) return 'contrast ' + [...c];
    const b = texAdjust(new Float32Array([0.5]), 0, 20, false); return Math.abs(b[0] - 0.7) < 1e-6 || 'bright ' + b[0];
  },
  'texture pressure / size link (tdAlpha, tdStamp, tdLinkScale)': () => {
    if (tdAlpha(0.2, 0, 1) !== 0.2 || tdAlpha(0.2, 1, 1) !== 1 || Math.abs(tdAlpha(0.2, 0.5, 0.5) - 0.4) > 1e-9) return 'alpha';
    const m = new Float32Array(100); tdStamp(m, 10, 10, 5, 5, 2, 0.4); tdStamp(m, 10, 10, 5, 5, 1, 0.9); tdStamp(m, 10, 10, 5, 5, 3, 0.2);
    if (Math.abs(m[55] - 0.9) > 1e-6 || Math.abs(m[57] - 0.4) > 1e-6 || Math.abs(m[58] - 0.2) > 1e-6 || m[0] !== 0) return 'stamp ' + [m[55], m[57], m[58], m[0]];
    tdStamp(m, 10, 10, -5, -5, 2, 1); // outside: nothing, no error
    return tdLinkScale(1, 40, 20) === 2 && tdLinkScale(2, 10, 20) === 1 && tdLinkScale(1, 10, 0) === 1 || 'link';
  },
  'big-page stroke tiles (buftTiles)': () => {
    const t = buftTiles(500, 500, 30, 30, 2894, 4093); if (JSON.stringify(t) !== '[[0,0],[1,0],[0,1],[1,1]]') return 'corner ' + JSON.stringify(t);
    if (buftTiles(-50, -50, 10, 10, 2894, 4093).length !== 0 || buftTiles(-50, -50, 100, 100, 2894, 4093).length !== 1) return 'clamp low';
    const e = buftTiles(2800, 4000, 500, 500, 2894, 4093); return JSON.stringify(e) === '[[5,7]]' || 'clamp high ' + JSON.stringify(e);
  },
  'selection transform quads (quadPoint, quadScaleCorner, quadScaleEdge, quadRotate)': () => {
    const q = [[0, 0], [10, 0], [10, 10], [0, 10]];
    const p = quadPoint(q, 0.5, 0.5); if (p[0] !== 5 || p[1] !== 5) return 'point';
    if (!quadIsAffine(q) || quadIsAffine([[0, 0], [10, 0], [20, 20], [0, 10]])) return 'affine';
    const s = quadScaleCorner(q, 2, 20, 30, false); if (s[2][0] !== 20 || s[2][1] !== 30 || s[0][0] !== 0) return 'corner ' + JSON.stringify(s);
    const k = quadScaleCorner(q, 2, 20, 12, true); if (Math.abs(k[2][0] - 20) > 1e-9 || Math.abs(k[2][1] - 20) > 1e-9) return 'keep ' + JSON.stringify(k);
    const e = quadScaleEdge(q, 1, 30, 5); if (e[1][0] !== 30 || e[2][0] !== 30 || e[0][0] !== 0) return 'edge ' + JSON.stringify(e);
    const r = quadRotate(q, Math.PI / 2, 5, 5); if (Math.abs(r[0][0] - 10) > 1e-9 || Math.abs(r[0][1]) > 1e-9) return 'rotate ' + JSON.stringify(r);
    const b = quadBox(q, 0); return b.x === 0 && b.w === 10 || 'box';
  },
  'quick export sizes and layer panel helpers (fitBox, imgxPreset, lthumbW, layerMatch)': () => {
    if (JSON.stringify(fitBox(200, 100, 1080, 1080)) !== '{"x":0,"y":270,"w":1080,"h":540}') return 'fit wide ' + JSON.stringify(fitBox(200, 100, 1080, 1080));
    if (JSON.stringify(fitBox(100, 300, 512, 512)) !== '{"x":171,"y":0,"w":171,"h":512}') return 'fit tall ' + JSON.stringify(fitBox(100, 300, 512, 512));
    const a4 = imgxPreset('a4'); if (!a4 || a4[2] !== 'pdf' || a4[3] / a4[6] * 25.4 < 209 || a4[3] / a4[6] * 25.4 > 211) return 'a4';
    if (imgxPreset('nope') !== null || imgxPreset('sticker')[5] !== 'none') return 'presets';
    if (lthumbW('s') >= lthumbW('m') || lthumbW('m') >= lthumbW('l') || lthumbW('x') !== lthumbW('m')) return 'thumb sizes';
    return layerMatch('Green Ink', ' ink') && layerMatch('x', '') && !layerMatch('Red', 'blue') ? true : 'match';
  },
  'image export encoders (bmpEncode, tiffEncode, icoEncode, svgWrap, trimBox, imgxSize)': async () => {
    const px = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 128]);
    const b = bmpEncode(px, 2, 1), bv = new DataView(b.buffer);
    if (b[0] !== 66 || b[1] !== 77 || bv.getUint32(2, true) !== b.length || bv.getUint16(28, true) !== 32) return 'bmp header';
    if (b[122] !== 0 || b[124] !== 255 || b[125] !== 255 || b[126] !== 255 || b[129] !== 128) return 'bmp pixels ' + Array.from(b.slice(122));
    const t = tiffEncode(px, 2, 1), c = await readTIFF(t.buffer), d = c.getContext('2d').getImageData(0, 0, 2, 1).data;
    if (d[0] !== 255 || d[3] !== 255 || d[6] !== 255 || Math.abs(d[7] - 128) > 1) return 'tiff round trip ' + Array.from(d);
    const ico = icoEncode(new Uint8Array([1, 2, 3]), 256, 32), iv = new DataView(ico.buffer);
    if (iv.getUint16(2, true) !== 1 || ico[6] !== 0 || ico[7] !== 32 || iv.getUint32(14, true) !== 3 || iv.getUint32(18, true) !== 22 || ico[22] !== 1) return 'ico';
    if (!/<svg[^>]*width="5"[^>]*height="4"/.test(svgWrap('data:x', 5, 4))) return 'svg';
    const a = new Uint8ClampedArray(5 * 4 * 4); a[(2 * 5 + 1) * 4 + 3] = 9; a[(3 * 5 + 3) * 4 + 3] = 1;
    if (JSON.stringify(trimBox(a, 5, 4)) !== '{"x":1,"y":2,"w":3,"h":2}' || trimBox(new Uint8ClampedArray(16), 2, 2) !== null) return 'trim';
    if (JSON.stringify(imgxSize(1000, 500, 0.5, 0)) !== '{"w":500,"h":250}' || JSON.stringify(imgxSize(1000, 500, 1, 256)) !== '{"w":256,"h":128}') return 'size';
    return true;
  },
  'sharp moves / flips (quadMat, quadCrisp, quadHalvings)': () => {
    const q = [[3.4, 7.6], [13.4, 7.6], [13.4, 17.6], [3.4, 17.6]], m = quadMat(q, 10, 10);
    if (JSON.stringify(quadCrisp(m)) !== '[1,0,0,1,3,8]') return 'move ' + JSON.stringify(quadCrisp(m));
    const f = quadCrisp(quadMat([[10, 0], [0, 0], [0, 10], [10, 10]], 10, 10)); if (JSON.stringify(f) !== '[-1,0,0,1,10,0]') return 'flip ' + JSON.stringify(f);
    const t = quadCrisp(quadMat(quadRotate([[0, 0], [10, 0], [10, 10], [0, 10]], Math.PI / 2, 5, 5), 10, 10)); if (!t || t[0] !== 0 || t[1] !== 1) return 'quarter ' + JSON.stringify(t);
    if (quadCrisp(quadMat([[0, 0], [20, 0], [20, 20], [0, 20]], 10, 10)) || quadCrisp(quadMat(quadRotate(q, 0.3, 5, 5), 10, 10))) return 'scale / rotate must not snap';
    return quadHalvings(1) === 0 && quadHalvings(0.5) === 0 && quadHalvings(0.4) === 1 && quadHalvings(0.2) === 2 && quadHalvings(0.1) === 3 || 'halvings';
  },
  'animated stickers (zlibStore, pngRows, apngBuild, webpChunks, webpAnimBuild)': () => {
    const raw = new Uint8Array(70000).map((_, i) => i & 255), z = zlibStore(raw);
    if (z[0] !== 0x78 || z.length !== 2 + raw.length + 2 * 5 + 4 || z[2] !== 0 || z[2 + 5 + 65535] !== 1) return 'stored blocks';
    const rows = pngRows(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8]), 1, 2); if (rows.join() !== '0,1,2,3,4,0,5,6,7,8') return 'rows ' + rows;
    const a = apngBuild([zlibStore(pngRows(new Uint8Array(16), 2, 2)), zlibStore(pngRows(new Uint8Array(16), 2, 2))], 2, 2, 83);
    const txt = String.fromCharCode(...a);
    if (a[1] !== 80 || !/IHDR/.test(txt) || !/acTL/.test(txt) || (txt.match(/fcTL/g) || []).length !== 2 || (txt.match(/fdAT/g) || []).length !== 1 || !/IEND$/.test(txt.slice(0, -4))) return 'apng chunks';
    const i = txt.indexOf('acTL'); if (a[i + 7] !== 2) return 'frame count';
    const j = txt.indexOf('fdAT'); if (a[j + 7] !== 2) return 'sequence number of fdAT';
    const still = [82, 73, 70, 70, 0, 0, 0, 0, 87, 69, 66, 80, 86, 80, 56, 76, 3, 0, 0, 0, 9, 9, 9, 0];
    const ch = webpChunks(new Uint8Array(still)); if (ch.length !== 1 || ch[0][0] !== 'VP8L' || ch[0][1].length !== 12) return 'webp chunks';
    const w = webpAnimBuild([{ chunks: ch }, { chunks: ch }], 300, 200, 100), wt = String.fromCharCode(...w);
    if (wt.slice(0, 4) !== 'RIFF' || wt.slice(8, 12) !== 'WEBP' || wt.slice(12, 16) !== 'VP8X' || (wt.match(/ANMF/g) || []).length !== 2 || !/ANIM/.test(wt)) return 'animated webp chunks';
    const size = w[4] | (w[5] << 8) | (w[6] << 16); if (size !== w.length - 8) return 'RIFF size';
    return (w[24] | (w[25] << 8)) + 1 === 300 || 'canvas width';
  },
  '3D pose library (poseMirror, POSES)': () => {
    const m = poseMirror({ armR: [-85, 10, -5], legL: [-20, 0, 3], spine: [0, -10, 0], _handR: 'Point', _y: 0.1 });
    if (JSON.stringify(m) !== JSON.stringify({ armL: [-85, -10, 5], legR: [-20, -0, -3], spine: [0, 10, -0], _handL: 'Point', _y: 0.1 })) return JSON.stringify(m);
    const n = POSE_LIB.reduce((k, g) => k + Object.keys(g[1]).length, 0); if (n < 20) return 'only ' + n + ' poses';
    for (const [, ps] of POSE_LIB) for (const k in ps) for (const j in ps[k]) if (j[0] !== '_' && !JOINT_NAMES.some(x => x[0] === j)) return k + ': unknown joint ' + j;
    for (const [, ps] of POSE_LIB) for (const k in ps) for (const h of ['_hands', '_handL', '_handR']) if (ps[k][h] && !HAND_POSES[ps[k][h]]) return k + ': unknown hand pose';
    return POSES.Wave && POSES['Hero landing'] ? true : 'not in POSES';
  },
  'starter templates geometry (tplPanels, tplEllipse)': () => {
    const P = tplPanels(1200, 3600, 4, 80, 50);
    if (P.length !== 4 || P[0].y !== 80 || Math.abs(P[3].y + P[3].h - 3520) > 1e-6 || P[1].y - (P[0].y + P[0].h) !== 50 || P[0].w !== 1040) return 'panels ' + JSON.stringify(P[3]);
    const E = tplEllipse(10, 20, 5, 3, 8); return E.length === 9 && E[0][0] === 15 && Math.abs(E[2][1] - 23) < 1e-9 && stwClosed(E) || 'ellipse';
  },
  'speed check parts (speedTop)': () => speedTop({ a: 10.4, b: 300, c: 0.2, d: 5 }, 2) === 'b 300 · a 10' && speedTop({}) === '—' || speedTop({ a: 10.4, b: 300, c: 0.2, d: 5 }, 2),
  'history panel jump (histJumpPlan)': () => histJumpPlan(5, 2, 0) === -3 && histJumpPlan(2, 5, 4) === 3 && histJumpPlan(2, 9, 4) === 4 && histJumpPlan(3, -1, 0) === -3 && histJumpPlan(3, 3, 2) === 0 || 'plan',
  'auto cloud backup (backupDue)': () => {
    const o = { on: true, signedIn: true, busy: false, changedAt: 5000, lastAt: 0, now: 700000, every: 600000, quietFor: 20000, quiet: 10000 };
    if (!backupDue(o)) return 'due';
    for (const [k, v] of [['on', false], ['signedIn', false], ['busy', true], ['changedAt', 0], ['quietFor', 2000]]) if (backupDue({ ...o, [k]: v })) return 'not due when ' + k + '=' + v;
    if (backupDue({ ...o, lastAt: 6000 })) return 'unchanged since the last backup';
    return !backupDue({ ...o, lastAt: 4000, now: 300000 }) || 'not before 10 minutes';
  },
  'daily drawing idea (dailyPrompt, dailyStreak)': () => {
    if (dailyPrompt('2026-12-03') !== dailyPrompt('2026-12-03')) return 'same idea all day';
    const week = new Set(['01', '02', '03', '04', '05', '06', '07'].map(d => dailyPrompt('2026-12-' + d))); if (week.size < 6) return 'ideas change every day';
    if (dailyPrompt('2026-12-03', 1) === dailyPrompt('2026-12-03')) return 'another idea differs';
    if (dailyStreak(['2026-12-01', '2026-12-02', '2026-12-03'], '2026-12-03') !== 3) return 'three days';
    if (dailyStreak(['2026-12-01', '2026-12-02'], '2026-12-03') !== 2) return 'yesterday still counts';
    if (dailyStreak(['2026-11-30', '2026-12-02'], '2026-12-03') !== 1) return 'a gap breaks it';
    if (dailyStreak(['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01'], '2027-01-01') !== 5) return 'across the new year';
    return dailyStreak([], '2026-12-03') === 0 && dailyDate(new Date(2026, 0, 5)) === '2026-01-05' || 'empty / date';
  },
  'pixel art (pxLine, pxPerfect, pxEllipse, pxDither, pxFlood, pxShade, pxSheetLayout)': () => {
    const l = pxLine(0, 0, 5, 2); if (l.length !== 6 || l[0].join() !== '0,0' || l[5].join() !== '5,2') return 'line ' + JSON.stringify(l);
    for (let i = 1; i < l.length; i++) if (Math.abs(l[i][0] - l[i - 1][0]) > 1 || Math.abs(l[i][1] - l[i - 1][1]) > 1) return 'line has gaps';
    if (pxLine(3, 3, 3, 3).length !== 1) return 'one point';
    const pp = pxPerfect([[0, 0], [1, 0], [1, 1], [2, 1], [2, 2]]); if (JSON.stringify(pp) !== '[[0,0],[1,1],[2,2]]') return 'pixel-perfect drops L corners: ' + JSON.stringify(pp);
    if (pxPerfect([[0, 0], [1, 0], [2, 0]]).length !== 3) return 'straight lines kept';
    const e = pxEllipse(0, 0, 9, 9), k = new Set(e.map(p => p.join()));
    if (!k.has('0,4') && !k.has('0,5')) return 'circle touches the left side';
    if (k.has('0,0') || k.has('4,4')) return 'circle: no corner, hollow inside';
    if (!e.every(([x, y]) => x >= 0 && x <= 9 && y >= 0 && y <= 9)) return 'circle inside its box';
    if (pxEllipse(0, 0, 9, 9, true).length <= e.length) return 'filled ellipse';
    let n = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) n += pxDither(x, y, 'checker'); if (n !== 8) return 'checker 50 %';
    n = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) n += pxDither(x, y, '25'); if (n !== 4) return 'dither 25 %';
    n = 0; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) n += pxDither(x, y, '75'); if (n !== 12) return 'dither 75 %';
    const d = new Uint8ClampedArray(4 * 4 * 4); const set = (x, y) => { d.set([255, 0, 0, 255], (y * 4 + x) * 4); };
    for (let y = 0; y < 4; y++) set(2, y); set(0, 0); // a red wall at x = 2, a lone red pixel at 0,0
    if (pxFlood(d, 4, 4, 1, 1).length !== 7) return 'fill stops at the wall: ' + pxFlood(d, 4, 4, 1, 1).length;
    if (pxFlood(d, 4, 4, 2, 0).length !== 4) return 'fill the wall only';
    if (pxFlood(d, 4, 4, 2, 0, true).length !== 5) return 'same colour everywhere';
    const pal = ['#000000', '#555555', '#aaaaaa', '#ffffff'];
    if (pxShade('#aaaaaa', 'dark', pal) !== '#555555' || pxShade('#aaaaaa', 'light', pal) !== '#ffffff' || pxShade('#000000', 'dark', pal) !== '#000000') return 'shade along the palette';
    const dk = hexToHsv(pxShade('#cc8844', 'dark', [])), c0 = hexToHsv('#cc8844'); if (dk.v >= c0.v) return 'shade darker by value';
    if (hexToHsv(pxShade('#cc8844', 'light', [])).v <= c0.v) return 'shade lighter by value';
    const L = pxSheetLayout(10, 32, 16); if (L.cols !== 8 || L.rows !== 2 || L.w !== 256 || L.h !== 32 || L.frames[9].x !== 32 || L.frames[9].y !== 16) return 'sheet ' + JSON.stringify(L).slice(0, 80);
    return pxSheetLayout(4, 16, 16).w === 64 || 'small sheet in one row';
  },
  'pixel art part 2 (pxColorsUsed, pxRecolor, pxAsepriteJson, pxTileAt)': () => {
    const d = new Uint8ClampedArray([255, 0, 0, 255, 255, 0, 0, 255, 0, 0, 255, 128, 9, 9, 9, 0]);
    const u = pxColorsUsed(d); if (u.length !== 2 || u[0].hex !== '#ff0000' || u[0].n !== 2 || u[1].hex !== '#0000ff') return 'colours used ' + JSON.stringify(u);
    if (pxRecolor(d, { '#ff0000': '#00ff00', '#0000ff': '#0000ff' }) !== 2 || d[1] !== 255 || d[0] !== 0 || d[10] !== 255 || d[11] !== 128) return 'recolour keeps alpha and other colours';
    const L = pxSheetLayout(4, 16, 16), A = pxAsepriteJson('hero', L, 125, [{ name: 'walk', from: 0, to: 3 }]);
    if (A.frames.length !== 4 || A.frames[2].frame.x !== 32 || A.frames[0].duration !== 125 || A.meta.size.w !== 64 || A.meta.frameTags[0].name !== 'walk' || A.meta.image !== 'hero.png') return 'aseprite json';
    const t = pxTileAt(37, 15, 16); return (t.tx === 2 && t.ty === 0 && t.x === 32 && t.y === 0) || 'tile at ' + JSON.stringify(t);
  },
  'easing curve (bezierEase) and walk cycle (walkPose)': () => {
    if (Math.abs(bezierEase(0.5, [0, 0, 1, 1]) - 0.5) > 1e-3 || bezierEase(0, [0.4, 0, 0.6, 1]) !== 0 || bezierEase(1, [0.4, 0, 0.6, 1]) !== 1) return 'linear and ends';
    if (bezierEase(0.25, [0.42, 0, 1, 1]) >= 0.25) return 'ease in starts slow';
    if (bezierEase(0.25, [0, 0, 0.58, 1]) <= 0.25) return 'ease out starts fast';
    let over = 0; for (let t = 0; t <= 1; t += 0.05) over = Math.max(over, bezierEase(t, [0.34, 1.56, 0.64, 1])); if (over <= 1.02) return 'back overshoots';
    if (easeT(0.3, [0, 0, 1, 1]).toFixed(3) !== '0.300' || easeT(0.3, 0) !== 0.3) return 'easeT takes a curve or a number';
    const a = walkPose(0, 8), b = walkPose(2, 8), c = walkPose(4, 8);
    if (!(b.hip[1] > a.hip[1])) return 'body is higher at passing than at contact';
    if (Math.sign(a.legL.foot[0] - a.hip[0]) === Math.sign(a.legR.foot[0] - a.hip[0])) return 'contact: one foot in front, one behind';
    if (Math.abs(a.legL.foot[0] + c.legL.foot[0]) > 0.05) return 'half a cycle later the legs swap';
    return [a, b, c].every(p => p.head[1] > 0.85 && p.legL.foot[1] > -0.05) || 'figure stands on the ground';
  },
  'symmetry line move / turn / fade (symAxisFrom, symFadeAlpha…)': () => {
    const a = symAxisFrom(100, 50, Math.PI / 2, 10), i = symAxisInfo(a);
    if (Math.abs(i.cx - 100) > 1e-9 || Math.abs(i.cy - 50) > 1e-9 || Math.abs(i.th - Math.PI / 2) > 1e-9 || Math.abs(a.y1 - a.y0 - 20) > 1e-9) return 'axis round trip';
    if (Math.abs(symSnapAngle(0.27, Math.PI / 12) - Math.PI / 12) > 1e-9) return 'snap 15°';
    if (symFadeAlpha(100, 200, 50) !== 1 || symFadeAlpha(225, 200, 50) !== 0.5 || symFadeAlpha(400, 200, 50) !== 0) return 'fade';
    const c = symSnapCentre(203, 140, 400, 300, 5); if (c.x !== 200 || c.y !== 140) return 'snap centre ' + JSON.stringify(c);
    return Math.abs(symLineDist(10, 5, [0, 0], 1, 0) - 5) < 1e-9 || 'line distance';
  },
  'separate part (partMask)': () => {
    const w = 20, h = 10, a = new Uint8Array(w * h), put = (x0, y0, x1, y1, v = 255) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) a[y * w + x] = v; };
    put(1, 1, 4, 4); put(6, 1, 7, 2); put(14, 5, 17, 8); put(5, 3, 5, 3, 6); // 1 px gap to the second square; faint pixel between
    const r0 = partMask(a, w, h, 2, 2, 0); if (!r0 || r0.n !== 16 || r0.box.w !== 4) return 'no gap jumping: only the clicked square ' + (r0 && r0.n);
    const r2 = partMask(a, w, h, 2, 2, 2); if (!r2 || r2.n !== 16 + 4 + 1 || r2.mask[6 * w + 15]) return 'gap 2 joins the near square and the faint pixel, not the far one ' + (r2 && r2.n);
    const near = partMask(a, w, h, 12, 6, 0, 16, 3); if (!near || near.box.x !== 14) return 'click near a part picks it';
    if (partMask(a, w, h, 10, 0, 0, 16, 2) !== null) return 'empty paper = nothing';
    const u = selBarSpot(100, 200, 50, 150, 800, 600, 300, 40); if (u.y !== 160 || u.x !== 0 + 8 + 0 && u.x !== 8) return 'bar under the box, kept inside ' + JSON.stringify(u);
    const t = selBarSpot(300, 400, 300, 590, 800, 600, 200, 40); return t.y === 250 || 'no room below: above the box ' + JSON.stringify(t);
  },
  'website help page is up to date (node tools/build_help.cjs)': async () => {
    if (typeof buildToolTutorials === 'function') buildToolTutorials();
    const r = await fetch('/site/help/index.html'); if (!r.ok) return 'site/help/index.html missing';
    const h = await r.text(), miss = TUTORIALS.filter(t => !h.includes('id="t-' + t.id + '"')).map(t => t.id);
    const tips = HELP_TIPS.filter(t => !h.includes(t.t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'))).map(t => t.t);
    return !miss.length && !tips.length || { run: 'node tools/build_help.cjs', tutorials: miss, questions: tips.slice(0, 5) };
  },
  'weekly challenge (SFSB.challenge)': () => {
    const S = window.SFSB; if (!S || !S.challenge) return 'cloud-lib has no challenge()';
    const a = S.challenge(new Date('2026-12-07T10:00:00Z')), b = S.challenge(new Date('2026-12-13T22:00:00Z')), c = S.challenge(new Date('2026-12-14T01:00:00Z'));
    if (a.key !== '2026-W50' || b.key !== a.key || c.key !== '2026-W51') return 'ISO weeks: ' + [a.key, b.key, c.key];
    if (a.from !== '2026-12-07' || a.to !== '2026-12-13' || a.tag !== '#challenge-2026-W50' || !a.theme) return 'week range / tag ' + JSON.stringify(a);
    return S.challenge(new Date('2021-01-01T12:00:00Z')).key === '2020-W53' || 'year edge';
  },
  'one-click starter from the website (startParam)': () => JSON.stringify([startParam('?start=anim'), startParam('?start=bounce'), startParam('?start=nope'), startParam('')]) === '[{"kind":"anim"},{"tpl":"bounce"},null,null]',
  'gap closing preview (gapBridges)': () => {
    const w = 30, h = 20, wall = new Uint8Array(w * h);
    for (let x = 2; x < 28; x++) { if (x < 13 || x > 15) wall[10 * w + x] = 1; } // a line with a 3 px gap at x 13..15
    const b = gapBridges(wall, w, h, 4); if (!b[10 * w + 14]) return 'the gap is bridged';
    if (b[3 * w + 5] || b[10 * w + 5]) return 'nothing away from the gap, never on the line itself';
    const b2 = gapBridges(wall, w, h, 2); return !b2[10 * w + 14] || 'a 3 px gap is too wide for Close gaps 2';
  },
  'trace image (traceEdges)': () => {
    const w = 20, h = 20, d = new Uint8ClampedArray(w * h * 4).fill(255);
    for (let y = 0; y < h; y++) for (let x = 10; x < w; x++) { const j = (y * w + x) * 4; d[j] = d[j + 1] = d[j + 2] = 0; } // black right half
    const E = traceEdges(d, w, h, 50, 1); if (!E[10 * w + 10] && !E[10 * w + 9]) return 'edge found at the border';
    if (E[10 * w + 3] || E[10 * w + 16]) return 'flat areas stay empty';
    const T = traceEdges(d, w, h, 50, 3); return T[10 * w + 7] > 0 || 'thickness grows the line';
  },
  'recolour same-colour area (sameColourMask)': () => {
    const w = 6, h = 2, d = new Uint8ClampedArray(w * h * 4);
    for (let i = 0; i < w * h; i++) { const x = i % w, j = i * 4; d[j] = x < 3 ? 200 : 20; d[j + 1] = 50; d[j + 2] = 50; d[j + 3] = x === 5 ? 0 : 255; }
    const r = sameColourMask(d, w, h, 1, 0); if (!r || r.n !== 6 || r.mask[3]) return 'left colour block only ' + (r && r.n);
    const r2 = sameColourMask(d, w, h, 3, 1); if (!r2 || r2.n !== 4 || r2.mask[5]) return 'transparent pixels never join';
    return sameColourMask(d, w, h, 5, 0) === null || 'clicking empty = nothing';
  },
  'recolour part (recolorPixels)': () => {
    const d = new Uint8ClampedArray([100, 100, 100, 255, 200, 200, 200, 255, 50, 50, 50, 0, 10, 20, 30, 255]), m = new Uint8Array([1, 1, 1, 0]);
    const flat = new Uint8ClampedArray(d); if (recolorPixels(flat, m, [255, 0, 0], false) !== 2) return 'counts visible masked pixels';
    if (flat[0] !== 255 || flat[1] !== 0 || flat[8] !== 50 || flat[12] !== 10 || flat[3] !== 255) return 'flat: masked pixels red, transparent and outside untouched';
    const sh = new Uint8ClampedArray(d); recolorPixels(sh, m, [100, 100, 100], true);
    return sh[0] === 50 && sh[4] === 150 || 'shading kept: darker stays darker ' + [sh[0], sh[4]];
  },
  'colour harmony (harmonyColors)': () => {
    for (const [k] of HARMONY_RULES) { const c = harmonyColors('#cc3322', k); if (c.length !== 5 || c[0] !== '#cc3322' || !c.every(x => /^#[0-9a-f]{6}$/.test(x))) return k + ': ' + c; }
    const comp = hexToHsv(harmonyColors('#ff0000', 'comp')[1]); if (Math.abs(comp.h - 180) > 2) return 'complement of red is cyan: ' + comp.h;
    const tri = harmonyColors('#ff0000', 'triad').slice(1, 3).map(c => Math.round(hexToHsv(c).h)); if (tri.join() !== '120,240') return 'triad ' + tri;
    const sh = harmonyColors('#808080', 'shades'); if (hexToHsv(sh[1]).v >= hexToHsv(sh[0]).v || hexToHsv(sh[4]).v <= hexToHsv(sh[0]).v) return 'shades darker and lighter';
    return hexToHsv(harmonyColors('#777777', 'comp')[1]).s > 0.2 || 'greys still show the rule';
  },
  'colours from a picture (paletteFromPixels)': () => {
    const mk = cols => { const d = []; for (const [c, n] of cols) for (let i = 0; i < n; i++) d.push(...c, 255); return d; };
    const p = paletteFromPixels(mk([[[255, 0, 0], 50], [[250, 5, 5], 20], [[0, 0, 255], 40], [[255, 255, 255], 30]]), 3);
    if (p.length !== 3) return 'three colours: ' + p;
    const near = (h, rgb) => { const c = hexToRgb(h); return Math.abs(c[0] - rgb[0]) + Math.abs(c[1] - rgb[1]) + Math.abs(c[2] - rgb[2]) < 20; };
    if (!p.some(h => near(h, [253, 2, 2])) || !p.some(h => near(h, [0, 0, 255])) || !p.some(h => near(h, [255, 255, 255]))) return 'groups: ' + p;
    if (paletteFromPixels([0, 0, 0, 0, 10, 10, 10, 0], 4).length !== 0) return 'transparent pixels ignored';
    if (paletteFromPixels(mk([[[10, 20, 30], 5]]), 8).join() !== '#0a141e') return 'one colour only';
    return paletteFromPixels(mk([[[255, 0, 0], 50], [[0, 0, 255], 40]]), 2).join() === paletteFromPixels(mk([[[255, 0, 0], 50], [[0, 0, 255], 40]]), 2).join() || 'same result every time';
  },
  'shape tween (stwResample, stwAlign, stwLerpLine, stwFrames)': () => {
    const r = stwResample([[0, 0, 0], [10, 0, 1]], 5);
    if (r.length !== 5 || r[2][0] !== 5 || Math.abs(r[2][2] - 0.5) > 1e-9) return 'resample ' + JSON.stringify(r);
    const L = stwResample([[0, 0, 1], [10, 0, 1], [10, 10, 1]], 3); if (Math.abs(L[1][0] - 10) > 1e-9 || Math.abs(L[1][1]) > 1e-9) return 'resample corner';
    const a = stwResample([[0, 0, 1], [100, 0, 1]], 9), b = stwAlign(a, stwResample([[100, 50, 1], [0, 50, 1]], 9));
    if (b[0][0] !== 0) return 'open line not turned round';
    if (stwAlign(a, stwResample([[500, 300, 1], [600, 300, 1]], 9))[0][0] !== 500) return 'a moved open line keeps its direction';
    const circ = (cx, r, n, rev) => { const p = []; for (let i = 0; i <= n; i++) { const t = (rev ? -1 : 1) * i / n * Math.PI * 2 + (rev ? 1 : 0); p.push([cx + r * Math.cos(t), r * Math.sin(t), 1]); } return p; };
    const ca = stwResample(circ(0, 50, 40), 21), cb = stwAlign(ca, stwResample(circ(0, 80, 40, true), 21));
    if (!stwClosed(ca) || Math.sign(stwArea(cb.slice(0, -1))) !== Math.sign(stwArea(ca.slice(0, -1))) || Math.hypot(cb[0][0] - 80, cb[0][1]) > 20) return 'closed loop alignment';
    const cm = stwAlign(ca, stwResample(circ(0, 80, 40).map(p => [p[0] + 400, p[1] + 300, 1]), 21)); if (Math.hypot(cm[0][0] - 480, cm[0][1] - 300) > 20) return 'moved loop starts on the same side: ' + cm[0];
    const s = { size: 10, opacity: 1 }, A = [{ s, color: '#000000', pts: [[0, 0, 1], [100, 0, 1]] }], B = [{ s: { size: 20, opacity: 1 }, color: '#ff0000', pts: [[0, 100, 1], [100, 100, 1]] }];
    const m = stwLerpLine(A[0], B[0], 0.5);
    if (Math.abs(m.pts[0][1] - 50) > 1e-6 || m.s.size !== 15 || m.color !== '#800000') return 'half way ' + JSON.stringify([m.pts[0], m.s.size, m.color]);
    const F = stwFrames(A, B, 4); if (F.length !== 3 || Math.abs(F[0][0].pts[0][1] - 25) > 1e-6) return 'frames';
    const G = stwFrames(A, B.concat([{ s, color: '#000', pts: [[50, 50, 1], [60, 50, 1]] }]), 2);
    if (G[0].length !== 2 || G[0][1].pts[0][0] <= 50 || G[0][1].s.size >= 10) return 'a line with no partner grows from its centre';
    return Math.abs(stwFrames(A, B, 4, 60)[0][0].pts[0][1] - 25) > 5 || 'ease changes the spacing';
  },
  'speed-paint plan (tlPlan, tlRealMs, tlSpeedText, tlFit)': () => {
    const p = tlPlan(5, 9, true);
    if (p.length !== 9 || p[0].a !== 0 || p[0].t !== 0 || p[8].a !== 4 || p[4].a !== 2 || p[4].t !== 0) return 'plan ends / middle';
    if (!(p[1].a === 0 && p[1].b === 1 && Math.abs(p[1].t - 0.5) < 1e-3)) return 'smooth mix ' + JSON.stringify(p[1]);
    const q = tlPlan(5, 9, false); if (q.some(x => x.t !== 0 || x.a !== x.b) || q[1].a !== 1) return 'hard cuts';
    if (tlPlan(100, 10, true).some((x, i, A) => i && x.a < A[i - 1].a)) return 'fewer frames than snapshots';
    if (tlRealMs([1000, 3000, 503000, 504000]) !== 2000 + 60000 + 1000) return 'real time with a break: ' + tlRealMs([1000, 3000, 503000, 504000]);
    if (tlRealMs([undefined, 5000]) !== 0) return 'old snapshots without times';
    if (tlSpeedText(60000, 20000) !== '×3' || tlSpeedText(1000, 20000) !== '' || tlSpeedText(3600000, 20000) !== '×180' || tlSpeedText(50000, 20000) !== '×2.5') return 'speed text';
    const v = tlFit(1280, 701, 'auto'); if (v.w !== 1280 || v.h !== 700) return 'even size';
    return tlFit(900, 1280, 'square').w === 1080 && tlFit(10, 10, 'vertical').h === 1280 && tlFit(10, 10, 'wide').w === 1280 || 'shapes';
  },
  'small tip copies (tipBucket)': () => {
    if (tipBucket(300, 256) !== null || tipBucket(210, 256) !== null) return 'big dabs use the full tip';
    for (const d of [3, 7.5, 12, 40, 99, 180]) { const b = tipBucket(d, 256); if (!(b >= d && b <= d * 1.2 + 1)) return 'bucket ' + d + ' → ' + b; }
    return tipBucket(0, 256) === null || 'zero';
  },
  'pressure curve (prCurve)': () => {
    const c = [[0, 0.2], [0.5, 0.4], [1, 1]];
    return prCurve(c, 0) === 0.2 && Math.abs(prCurve(c, 0.25) - 0.3) < 1e-9 && Math.abs(prCurve(c, 0.75) - 0.7) < 1e-9 && prCurve(c, 2) === 1 && prCurve(null, 0.3) === 0.3;
  },

  'keyframes: keyAt / nextKey': () => {
    const l = { cels: new Map([[0, 1], [4, 1], [9, 1]]) };
    return keyAt(l, 0) === 0 && keyAt(l, 3) === 0 && keyAt(l, 4) === 4 && keyAt(l, 20) === 9 && nextKey(l, 4) === 9 && nextKey(l, 9) === null && keyAt({ cels: new Map() }, 2) === null;
  },

  'matrices: inverse undoes the transform': () => {
    const m = [Math.cos(0.5) * 2, Math.sin(0.5) * 2, -Math.sin(0.5) * 2, Math.cos(0.5) * 2, 30, -12], [x, y] = applyMat(m, 7, 11), [a, b] = applyMat(invMat(m), x, y);
    return Math.abs(a - 7) < 1e-9 && Math.abs(b - 11) < 1e-9 && invMat([0, 0, 0, 0, 1, 1]) === null;
  },

  'CRC-32 (zip export)': () => crc32(new TextEncoder().encode('123456789')) === 0xCBF43926,

  'zip export: files with their names': async () => {
    const z = makeZip([{ name: 'a.txt', data: new TextEncoder().encode('hello') }]), u = new Uint8Array(await z.arrayBuffer());
    const s = new TextDecoder().decode(u);
    return u[0] === 0x50 && u[1] === 0x4b && s.includes('a.txt') && s.includes('hello') ? true : { len: u.length, head: [...u.slice(0, 4)] };
  },

  'Clip Studio gradient (parseGradation)': () => {
    const rec = (r, g, b, a, pos) => { const o = new Uint8Array(28), dv = new DataView(o.buffer); o[0] = r; o[4] = g; o[8] = b; o[12] = a; dv.setUint32(20, pos); return o; };
    const head = new Uint8Array(12), dv = new DataView(head.buffer); dv.setUint32(0, 12); dv.setUint32(4, 28); dv.setUint32(8, 2);
    const blob = new Uint8Array([...head, ...rec(0, 0, 255, 255, 0x8000), ...rec(255, 0, 0, 128, 0)]);
    const st = parseGradation(blob);
    return st && st.length === 2 && st[0][0] === 0 && /rgba\(255,0,0,0\.50/.test(st[0][1]) && st[1][1] === '#0000ff' ? true : st;
  },

  'Clip Studio pressure settings (sutEffector)': () => {
    const b = new Uint8Array(16 + 12 + 2 * 16), dv = new DataView(b.buffer);
    dv.setUint32(8, 16); dv.setUint32(12, 30); dv.setUint32(16, 12); dv.setUint32(20, 2); dv.setUint32(24, 16);
    dv.setFloat64(28, 0); dv.setFloat64(36, 0.1); dv.setFloat64(44, 1); dv.setFloat64(52, 0.9);
    const o = sutEffector(b);
    return o.bits === 16 && Math.abs(o.min - 0.3) < 1e-9 && o.curve && o.curve[0][1] === 0.1 && o.curve[1][1] === 0.9 ? true : o;
  },

  'tar reader (Clip Studio materials)': () => {
    const enc = new TextEncoder(), h = new Uint8Array(512); h.set(enc.encode('thumbnail/thumbnail.png')); h.set(enc.encode('00000000003\0'), 124);
    const data = new Uint8Array(512); data.set([7, 8, 9]);
    const t = untar(new Uint8Array([...h, ...data, ...new Uint8Array(1024)]));
    const f = t['thumbnail/thumbnail.png'];
    return f && f.length === 3 && f[2] === 9 ? true : Object.keys(t);
  },

  'QuickShape recognises a line and a circle': () => {
    const line = [], circ = [];
    for (let i = 0; i <= 40; i++) line.push([10 + i * 5, 20 + i * 2 + (i % 2) * 0.6]);
    for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2; circ.push([200 + Math.cos(a) * 60, 200 + Math.sin(a) * 60]); }
    const a = recognizeShape(line), b = recognizeShape(circ);
    return a && a.type === 'line' && b && b.type === 'ellipse' ? true : [a && a.type, b && b.type];
  },

  'TIFF reader: uncompressed RGB': async () => {
    // 2×1 pixels: red, blue; little-endian, one strip
    const tags = [[256, 3, 1, 2], [257, 3, 1, 1], [258, 3, 1, 8], [259, 3, 1, 1], [262, 3, 1, 2], [273, 4, 1, 0], [277, 3, 1, 3], [278, 3, 1, 1], [279, 4, 1, 6]];
    const ifd = 8, dataOff = ifd + 2 + tags.length * 12 + 4, buf = new ArrayBuffer(dataOff + 6), dv = new DataView(buf);
    dv.setUint16(0, 0x4949); dv.setUint16(2, 42, true); dv.setUint32(4, ifd, true); dv.setUint16(ifd, tags.length, true);
    tags.forEach(([tag, type, cnt, val], i) => { const e = ifd + 2 + i * 12; dv.setUint16(e, tag, true); dv.setUint16(e + 2, type, true); dv.setUint32(e + 4, cnt, true); if (tag === 273) val = dataOff; if (type === 3) dv.setUint16(e + 8, val, true); else dv.setUint32(e + 8, val, true); });
    new Uint8Array(buf, dataOff).set([255, 0, 0, 0, 0, 255]);
    const c = await readTIFF(buf), d = c.getContext('2d').getImageData(0, 0, 2, 1).data;
    return c.width === 2 && d[0] === 255 && d[2] === 0 && d[6] === 255 ? true : [c.width, ...d];
  },

  'face sliders: easing and in-between values': () => {
    const l = { faceParts: [{ id: 'm', kind: 'mouth', name: 'm', x: 0, y: 0, w: 4, h: 4 }], cels: new Map() };
    return faceEase(0) === 0 && faceEase(1) === 1 && faceEase(0.5) === 0.5 && faceVal({ _face: { v: { m: 0.7 } } }, l.faceParts[0]) === 0.7 &&
      faceVal(null, l.faceParts[0]) === 0 && faceVal(null, { id: 'e', kind: 'eye' }) === 1;
  },

  'face sliders: closing an eye drawn on skin leaves no hole': () => {
    const c = makeCel(true), g = c.getContext('2d');
    g.fillStyle = '#f0d0b0'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = '#fff'; g.strokeStyle = '#111'; g.lineWidth = 3; g.beginPath(); g.ellipse(60, 60, 20, 12, 0, 0, 7); g.fill(); g.stroke();
    const l = { faceParts: [{ id: 'e', kind: 'eye', name: 'e', x: 36, y: 44, w: 48, h: 32 }], cels: new Map() };
    const k = makeCel(true); k._face = { rest: c, v: { e: 0 } }; faceRender(l, k);
    const d = k.getContext('2d').getImageData(36, 44, 48, 32).data; let holes = 0, white = 0, dark = 0;
    for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 250) holes++; if (d[i] > 245 && d[i + 1] > 245) white++; if (d[i] < 60) dark++; }
    return !holes && white < 10 && dark > 20 ? true : { holes, white, dark };
  },

  'undo step keeps one copy and swaps it back and forth': () => {
    const cel = makeCanvas(10, 10), ctx = cel.getContext('2d'), t = { cel, ctx, layer: { cels: new Map() }, created: false, key: 0, frame: 0 }, b = { x: 0, y: 0, w: 10, h: 10 };
    ctx.fillStyle = '#f00'; ctx.fillRect(0, 0, 10, 10); const before = crop(cel, b);
    ctx.fillStyle = '#00f'; ctx.fillRect(0, 0, 10, 10);
    const e = celEntry(t, b, before, crop(cel, b)), px = () => [...ctx.getImageData(5, 5, 1, 1).data].slice(0, 3).join();
    e.undo(); const u = px(); e.redo(); const r = px(); e.undo(); const u2 = px();
    return u === '255,0,0' && r === '0,0,255' && u2 === '255,0,0' && e.bytes === 400 ? true : { u, r, u2, bytes: e.bytes };
  },

  'undo history stays within its memory budget': () => {
    const keep = history.undo.slice(), keepR = history.redo.slice();
    history.undo.length = 0; history.redo.length = 0;
    for (let i = 0; i < 30; i++) pushHistory({ bytes: HISTORY_BYTES / 4, undo() {}, redo() {} });
    const n = history.undo.length, total = historyBytes();
    history.undo.length = 0; history.undo.push(...keep); history.redo.push(...keepR);
    return n === 4 && total <= HISTORY_BYTES ? true : { n, total, budget: HISTORY_BYTES };
  },

  'helper canvases are 1×1 while unused': () => {
    const sizes = [onionCanvas, antsCanvas, snapCanvas, rawCanvas, tmpCanvas].map(c => c.width * c.height);
    docSize(tmpCanvas, true); const big = tmpCanvas.width === state.w && tmpCanvas.height === state.h; docSize(tmpCanvas, false);
    return big && tmpCanvas.width === 1 && sizes.every(n => n <= 1 || n === state.w * state.h) ? true : { sizes, big };
  },

  'stroke quality changes the dab distance (mixing tools stay sparse)': () => {
    const m = QUALITY.mode, r = [];
    for (const q of ['fast', 'normal', 'best']) { QUALITY.mode = q; r.push(qualityStep(10, false), qualityStep(10, true)); }
    QUALITY.mode = m;
    return r[0] > r[2] && r[2] > r[4] && r[1] === 10 && r[3] === 10 && r[5] >= 8 ? true : r;
  },

  'quick setup sets only its keys and copies curves': () => {
    const s = { size: 33, tipId: 'x' }, p = ADV_PRESETS[0][1]; advApplyPreset(s, p);
    return s.size === 33 && s.tipId === 'x' && s.hardness === 1 && s.pCurve !== p.pCurve && s.pCurve[1][0] === p.pCurve[1][0];
  },

  'a new file starts with its paper locked': () => {
    newDocument(64, 64, 1, 12, false, 'u'); const p = state.layers.find(l => l.paper);
    return !!(p && p.locked);
  },

  'hair & cloth chain: still on frame 0, lags when the part moves, keeps bone lengths': () => {
    const pts = [[0, 0], [0, 40], [0, 80]], mats = [];
    for (let f = 0; f < 20; f++) mats.push([1, 0, 0, 1, Math.min(f, 5) * 20, 0]);
    const s = chainSolve(pts, mats, { stiff: 0.3, bounce: 0.5, grav: 0.5 });
    const len = Math.hypot(s[3][2][0] - s[3][1][0], s[3][2][1] - s[3][1][1]);
    return s[0][2][0] === 0 && s[3][2][0] < -5 && s[3][0][0] === 0 && Math.abs(len - 40) < 1 ? true : { f0: s[0][2], f3: s[3], len };
  },

  'hair & cloth chain: mix 0 = as drawn, inertia 0 = no lag, old settings still read': () => {
    const pts = [[0, 0], [0, 40], [0, 80]], mats = []; for (let f = 0; f < 10; f++) mats.push([1, 0, 0, 1, f * 20, 0]);
    const m0 = chainSolve(pts, mats, { mix: 0 })[5][2], i0 = chainSolve(pts, mats, { inertia: 0, gravity: 0 })[5][2], old = chainParams({ stiff: 0.7, bounce: 0.2, grav: 0.1 });
    return m0[0] === 0 && Math.abs(i0[0]) < 1 && old.strength === 0.7 && Math.abs(old.damping - 0.8) < 1e-9 && old.gravity === 0.1 ? true : { m0, i0, old };
  },

  'chain pose: a turned bone moves the bones after it, keys ease in between, lengths kept': () => {
    const pts = [[0, 0], [0, 10], [0, 20]], poses = [[0, [0, 0]], [10, [90, 0]]];
    const a = chainPosed(pts, poses, 10), m = chainPosed(pts, poses, 5), h = chainPosed(pts, poses, 30);
    const ok = Math.abs(a[1][0] + 10) < 1e-6 && Math.abs(a[2][0] + 20) < 1e-6 && Math.abs(Math.hypot(m[2][0] - m[1][0], m[2][1] - m[1][1]) - 10) < 1e-6 && m[2][0] < 0 && m[2][0] > -20 && h[2][0] === a[2][0];
    return ok ? true : { a, m, h };
  },

  'auto-save: only with changes, when quiet, not busy, after the minutes': () => {
    const b = { on: true, dirty: true, busy: false, quiet: true, now: 10 * 60000, last: 4 * 60000, min: 5 };
    return autoSaveDue(b) && !autoSaveDue({ ...b, dirty: false }) && !autoSaveDue({ ...b, quiet: false }) && !autoSaveDue({ ...b, busy: true }) && !autoSaveDue({ ...b, last: 6 * 60000 }) && !autoSaveDue({ ...b, on: false });
  },

  'start screen and pages panel: when they show, recent list order': () => {
    let l = []; for (const n of ['a', 'b', 'a', 'c']) l = recentMerge(l, { name: n }, 3);
    return hubShouldShow(null, true) && !hubShouldShow(null, false) && hubShouldShow('on', false) && !hubShouldShow('off', true)
      && l.map(e => e.name).join() === 'c,a,b' && pagesPanelWanted('auto', 'comic') && !pagesPanelWanted('off', 'comic') && !pagesPanelWanted('auto', 'illust');
  },

  'tool tuner: same strokes look the same, a missing half looks different, mixing tools are not tuned': () => {
    const w = 60, h = 12, A = new Uint8ClampedArray(w * h * 4), B = new Uint8ClampedArray(w * h * 4);
    for (let i = 3; i < A.length; i += 4) { A[i] = 255; B[i] = (i >> 2) % w < w / 2 ? 255 : 0; }
    const mix = tuneTool({ size: 10, smudge: 0.5, paint: 0.5 });
    return tuneDiffData(A, A, w, h) === 0 && tuneDiffData(A, B, w, h) > 0.4 && !Object.keys(mix.perf).length;
  },

  'mixing brushes paint on a copy in memory: read once, written back on flush': () => {
    const c = makeCanvas(300, 300), g = c.getContext('2d'); g.fillStyle = '#ff0000'; g.fillRect(0, 0, 300, 300);
    let reads = 0; const gi = g.getImageData.bind(g); g.getImageData = (...a) => { reads++; return gi(...a); };
    const st = { t: { ctx: g, cel: c } };
    for (let k = 0; k < 20; k++) { const im = mirGet(st, 100 + k, 100, 20, 20); for (let i = 0; i < im.data.length; i += 4) im.data[i + 1] = 255; mirCopy(st, im, 100 + k, 100, true); }
    cancelAnimationFrame(st.mirRaf); mirFlush(st);
    const px = gi(110, 110, 1, 1).data;
    return reads <= 4 && px[0] === 255 && px[1] === 255 ? true : { reads, px: [...px] };
  },

  'smart fill: a gap in a circle leaks without "close gaps" and is sealed with it; auto-flat finds each area': () => {
    const w = 60, h = 60, data = new Uint8ClampedArray(w * h * 4), line = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) data[i * 4 + 3] = 0;
    // a ring (radius 20, 2 px thick) with a 3 px gap on the right, and a line splitting the inside in two
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - 30, y - 30), gapHere = x > 46 && Math.abs(y - 30) <= 1;
      if ((d >= 19 && d <= 21 && !gapHere) || (x === 30 && d < 20)) { const i = y * w + x; line[i] = 1; data[i * 4 + 3] = 255; } }
    const g0 = state.fillGap; state.fillGap = 0; const plain = floodMask(data, w, h, 40, 30, 10); state.fillGap = g0; const sealed = floodGapMask(data, w, h, 40, 30, 10, 4);
    const leaked = plain.mask[2 * w + 2] === 1, inside = sealed && sealed.mask[30 * w + 40] === 1 && sealed.mask[2 * w + 2] === 0 && sealed.mask[30 * w + 22] === 0;
    const flats = flatLabels(line, w, h, 4, 10, true, 1), L = flats.labels;
    const two = L[30 * w + 22] > 0 && L[30 * w + 40] > 0 && L[30 * w + 22] !== L[30 * w + 40] && L[2 * w + 2] === 0;
    return leaked && inside && two ? true : { leaked, inside, two, a: L[30 * w + 22], b: L[30 * w + 40], out: L[2 * w + 2] };
  },

  'vector lines: crossings, erase to the crossing, slice, soft bend': () => {
    const h = { s: { size: 4 }, color: '#000', pts: [[0, 50, 1], [100, 50, 1]] }, v1 = { pts: [[30, 0, 1], [30, 100, 1]] }, v2 = { pts: [[70, 0, 1], [70, 100, 1]] };
    const xs = polyCross(h.pts, v1.pts), mid = vecErasePieces(h, [v1, v2], 50, 'cross'), whole = vecErasePieces(h, [v1, v2], 50, 'whole');
    const sl = polySlice(h.pts, 25, 75), bent = vecBend([[0, 0, 1], [50, 0, 1], [100, 0, 1]], 50, 0, 10, 40);
    const ok = Math.abs(xs[0] - 30) < 1e-6 && mid.length === 2 && Math.abs(mid[0].pts[1][0] - 30) < 1e-6 && Math.abs(mid[1].pts[0][0] - 70) < 1e-6 && whole.length === 0
      && Math.abs(sl[0][0] - 25) < 1e-6 && Math.abs(sl[sl.length - 1][0] - 75) < 1e-6 && bent[1][1] === 10 && bent[0][1] === 0;
    return ok ? true : { xs, mid: mid.map(m => m.pts), sl, bent };
  },

  'lip-sync: loudness per frame, mouths held at least 2 frames': () => {
    const peaks = Array.from({ length: 100 }, (_, i) => (i >= 40 && i < 60 ? 1 : i >= 20 && i < 40 ? 0.3 : 0.01));
    const loud = frameLoudness(peaks, 1, 10, 10), lv = lipFrames(loud), flick = lipFrames([0, 1, 0, 0, 0], 0.12, 0.45, 2);
    return lv[0] === 0 && lv[2] === 1 && lv[4] === 2 && lv[5] === 2 && lv[8] === 0 && flick.every(v => v === 0) ? true : { loud, lv, flick };
  },

  'comic text: vertical columns right to left, balloon bigger than the text': () => {
    const v = textLayout(['ab', 'c'], 20, 'v', 1.25, 'left', s => s.length * 10), h = textLayout(['abc'], 20, 'h', 1.25, 'center', s => s.length * 10);
    const b = balloonAround(h.box, 'ellipse', 20);
    return v.items[1].y > v.items[0].y && v.items[2].x < v.items[0].x && v.box.w === 50 && h.box.x === -15 && b.w > h.box.w * 1.4 && b.h > h.box.h * 1.4 ? true : { v, h, b };
  },

  'more FX: hue shift, contrast, duotone, posterize, edges': () => {
    const red = () => new Uint8ClampedArray([255, 0, 0, 255]);
    const h = fx2Hsb(red(), 120, 0, 0, false), g = fx2Hsb(red(), 0, -100, 0, false), c = fx2Contrast(new Uint8ClampedArray([100, 150, 200, 255]), 0, 60);
    const d = fx2Duotone(new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]), '#102030', '#ffeedd', 100), p = fx2Posterize(new Uint8ClampedArray([100, 200, 30, 255]), 2);
    const im = new Uint8ClampedArray(8 * 8 * 4); for (let i = 0; i < 64; i++) { const v = i % 8 < 4 ? 0 : 255; im.set([v, v, v, 255], i * 4); } const E = fx2Sobel(im, 8, 8);
    const ok = h[1] > 250 && h[0] < 5 && Math.abs(g[0] - g[1]) < 2 && c[0] < 100 && c[2] > 200 && d[0] === 16 && d[2] === 48 && d[4] === 255 && d[6] === 221
      && p[0] === 0 && p[1] === 255 && E[3 * 8 + 3] > 100 && E[3 * 8 + 1] === 0;
    return ok ? true : { h: [...h], g: [...g], c: [...c], d: [...d], p: [...p], e: [E[27], E[25]] };
  },

  'studio look: slider fill percent': () => rangeFillPct(5, 0, 10) === 50 && rangeFillPct(-3, 0, 10) === 0 && rangeFillPct(50, '', '') === 50 && rangeFillPct(1, 2, 2) === 0,

  'Ask button stays on screen when dragged': () => { const a = fabClamp(-50, 2000, 52, 390, 844), b = fabClamp(100, 200, 52, 390, 844); return a[0] === 6 && a[1] === 844 - 58 && b[0] === 100 && b[1] === 200 ? true : { a, b }; },

  'mixing brush dab: red over red stays red, full paint gives the brush colour': () => {
    const mk = (r, g, b) => { const S = new Uint8ClampedArray(20 * 20 * 4); for (let i = 0; i < S.length; i += 4) S.set([r, g, b, 255], i); return S; };
    const M = () => ({ G: 8, tw: 2, th: 2, ta: new Float32Array([1, 1, 1, 1]), carry: new Float32Array(256), pick: new Float32Array(256), init: false });
    const o = { blur: false, smudge: 0.5, strength: 1, paint: false, P: 0, D: 1, rgb: [0, 0, 0], tv: null };
    const A = mk(224, 64, 64); smudgeDab(M(), A, 20, 20, 0, 0, 5, 5, 10, o); const a = [...A.slice((10 * 20 + 10) * 4, (10 * 20 + 10) * 4 + 4)];
    const B = mk(224, 64, 64); smudgeDab(M(), B, 20, 20, 0, 0, 5, 5, 10, { ...o, paint: true, P: 1, D: 1, rgb: [32, 160, 64] }); const b = [...B.slice((10 * 20 + 10) * 4, (10 * 20 + 10) * 4 + 4)];
    const C = mk(224, 64, 64); smudgeDab(M(), C, 20, 20, 0, 0, 5, 5, 10, { ...o, blur: true }); const c = [...C.slice((10 * 20 + 10) * 4, (10 * 20 + 10) * 4 + 4)];
    const near = (p, q) => p.every((v, i) => Math.abs(v - q[i]) <= 2);
    return near(a, [224, 64, 64, 255]) && near(b, [32, 160, 64, 255]) && near(c, [224, 64, 64, 255]) && A[3] === 255 ? true : { a, b, c };
  },

  'GPU mixing engine compiles where WebGL2 exists': () => { const gl = document.createElement('canvas').getContext('webgl2'); return !gl || gpuMixInit() === true; },

  'hooks: run in order after the function, a failing hook does not stop the others, async waits; prefs never throw': async () => {
    const seen = [];
    hookAfter('markDirty', () => seen.push('b'), 5); hookAfter('markDirty', () => { throw new Error('broken'); }, 1); hookAfter('markDirty', () => seen.push('a'), -5);
    const ce = console.error; console.error = () => {}; markDirty(); console.error = ce;
    let after = null; hookAfter('saveDocument', () => { after = after || 'hook'; }, 99);
    const sd = HOOKABLE.saveDocument[0]();
    prefs.set('unit.x', 'y'); const pv = prefs.get('unit.x'); prefs.set('unit.x', null);
    return seen.join('') === 'ab' && typeof sd === 'function' && pv === 'y' && prefs.get('unit.x', 'd') === 'd' && escHtml('<a href="x">') === '&lt;a href=&quot;x&quot;&gt;' ? true : { seen, pv };
  },

  'every module started (no failure in the start-up list)': () => !window.__sfStartErrors || { failed: window.__sfStartErrors },

  'swap drawings: video layers have none': () => swapsOf({ vref: {} }).length === 0 && Array.isArray(swapsOf({})),
};

(async () => {
  const root = process.argv[2] || path.resolve(__dirname, '../..');
  const { pg, errors, done } = await H.open(root, 8870, { width: 1000, height: 700 });
  let failed = 0;
  for (const [name, fn] of Object.entries(TESTS)) {
    let r;
    try { r = await pg.evaluate(src => window.__sketchforge.scope('(' + src + ')')(), fn.toString()); } catch (e) { r = String(e.message || e).split('\n')[0]; }
    if (r === true) console.log('ok   ' + name);
    else { failed++; console.log('FAIL ' + name + '  ' + JSON.stringify(r)); }
  }
  await done();
  if (errors.length) { failed++; console.log('JS errors:', errors); }
  console.log(`${Object.keys(TESTS).length - failed} / ${Object.keys(TESTS).length} unit tests passed`, failed ? 'FAIL' : 'PASS');
  process.exit(failed ? 1 : 0);
})();
