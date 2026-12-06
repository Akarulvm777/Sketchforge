/* ---------- Animated stickers: APNG and animated WebP (3.13, Export animation) ----------
   Two more formats in the Export dialog, made for Discord / Telegram / WhatsApp stickers and the web: transparent
   background (no paper), full colour with soft edges (GIF only has on / off transparency and 256 colours), and an
   optional sticker size (512 px on the longer side, what Telegram asks for).
   • APNG: our own PNG writer (no library): each frame = RGBA rows with filter 0, zlib-compressed by the browser's
     CompressionStream('deflate'), or stored blocks without it (zlibStore, pure); apngBuild (pure) writes IHDR,
     acTL, then fcTL + IDAT (first frame) / fcTL + fdAT (others, with sequence numbers). Plays in every browser.
   • Animated WebP: each frame encoded by the browser as a still WebP (canvas.toBlob, Chrome / Android / Edge),
     its picture chunks (ALPH, VP8, VP8L) taken out (webpChunks, pure) and put into VP8X + ANIM + ANMF frames
     (webpAnimBuild, pure). Not offered where the browser cannot encode WebP (Safari). */
const STK = { size: 512 };
const stkPut32 = (a, o, v) => { a[o] = v >>> 24; a[o + 1] = (v >>> 16) & 255; a[o + 2] = (v >>> 8) & 255; a[o + 3] = v & 255; };
/* pure: one PNG chunk (length, type, data, CRC) */
function pngChunk(type, data) {
  const out = new Uint8Array(12 + data.length), t = [...type].map(c => c.charCodeAt(0));
  stkPut32(out, 0, data.length); out.set(t, 4); out.set(data, 8);
  stkPut32(out, 8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}
/* pure: zlib stream with stored (uncompressed) deflate blocks: for browsers without CompressionStream */
function zlibStore(raw) {
  const blocks = Math.max(1, Math.ceil(raw.length / 65535)), out = new Uint8Array(2 + raw.length + blocks * 5 + 4);
  out[0] = 0x78; out[1] = 0x01; let o = 2;
  for (let b = 0; b < blocks; b++) {
    const s = b * 65535, n = Math.min(65535, raw.length - s);
    out[o++] = b === blocks - 1 ? 1 : 0; out[o++] = n & 255; out[o++] = n >> 8; out[o++] = ~n & 255; out[o++] = (~n >> 8) & 255;
    out.set(raw.subarray(s, s + n), o); o += n;
  }
  let a = 1, c = 0; for (let i = 0; i < raw.length; i++) { a = (a + raw[i]) % 65521; c = (c + a) % 65521; }
  stkPut32(out, o, ((c << 16) | a) >>> 0);
  return out;
}
/* pure: RGBA pixels → PNG scanlines (filter byte 0 before each row) */
function pngRows(rgba, w, h) {
  const out = new Uint8Array(h * (w * 4 + 1));
  for (let y = 0; y < h; y++) { out[y * (w * 4 + 1)] = 0; out.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1); }
  return out;
}
async function zlibOf(raw) {
  if (typeof CompressionStream !== 'function') return zlibStore(raw);
  try { return new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer()); }
  catch (e) { return zlibStore(raw); }
}
/* pure: the APNG file from zlib-compressed frames (all w × h), each shown delayMs; loops 0 = forever */
function apngBuild(zframes, w, h, delayMs, loops = 0) {
  const parts = [new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])];
  const ihdr = new Uint8Array(13); stkPut32(ihdr, 0, w); stkPut32(ihdr, 4, h); ihdr[8] = 8; ihdr[9] = 6; // 8 bits, RGBA
  parts.push(pngChunk('IHDR', ihdr));
  const actl = new Uint8Array(8); stkPut32(actl, 0, zframes.length); stkPut32(actl, 4, loops); parts.push(pngChunk('acTL', actl));
  let seq = 0;
  const num = Math.max(1, Math.round(delayMs)), den = 1000;
  zframes.forEach((z, i) => {
    const f = new Uint8Array(26); stkPut32(f, 0, seq++); stkPut32(f, 4, w); stkPut32(f, 8, h); stkPut32(f, 12, 0); stkPut32(f, 16, 0);
    f[20] = num >> 8; f[21] = num & 255; f[22] = den >> 8; f[23] = den & 255; f[24] = 1; f[25] = 0; // dispose: clear to transparent; blend: replace
    parts.push(pngChunk('fcTL', f));
    if (i === 0) parts.push(pngChunk('IDAT', z));
    else { const d = new Uint8Array(4 + z.length); stkPut32(d, 0, seq++); d.set(z, 4); parts.push(pngChunk('fdAT', d)); }
  });
  parts.push(pngChunk('IEND', new Uint8Array(0)));
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0)); let o = 0; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
/* pure: the picture chunks of a still WebP file ([fourcc, bytes with header and padding]) */
function webpChunks(b) {
  const tag = o => String.fromCharCode(b[o], b[o + 1], b[o + 2], b[o + 3]), le = o => b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24) >>> 0;
  if (tag(0) !== 'RIFF' || tag(8) !== 'WEBP') return [];
  const out = []; let o = 12;
  while (o + 8 <= b.length) {
    const id = tag(o), n = le(o + 4), end = o + 8 + n + (n & 1);
    if (id === 'ALPH' || id === 'VP8 ' || id === 'VP8L') out.push([id, b.slice(o, Math.min(end, b.length))]);
    o = end;
  }
  return out;
}
/* pure: animated WebP from frames [{ chunks }] of size w × h, each shown durMs; loops 0 = forever */
function webpAnimBuild(frames, w, h, durMs, loops = 0) {
  const le24 = (a, o, v) => { a[o] = v & 255; a[o + 1] = (v >> 8) & 255; a[o + 2] = (v >> 16) & 255; };
  const chunk = (id, data) => { const n = data.length, c = new Uint8Array(8 + n + (n & 1)); c.set([...id].map(x => x.charCodeAt(0)), 0); c[4] = n & 255; c[5] = (n >> 8) & 255; c[6] = (n >> 16) & 255; c[7] = n >>> 24; c.set(data, 8); return c; };
  const vp8x = new Uint8Array(10); vp8x[0] = 0x10 | 0x02; le24(vp8x, 4, w - 1); le24(vp8x, 7, h - 1); // alpha + animation
  const anim = new Uint8Array(6); anim[4] = loops & 255; anim[5] = (loops >> 8) & 255; // background 0 (transparent)
  const parts = [chunk('VP8X', vp8x), chunk('ANIM', anim)];
  for (const f of frames) {
    const body = f.chunks.reduce((n, c) => n + c[1].length, 0), d = new Uint8Array(16 + body);
    le24(d, 0, 0); le24(d, 3, 0); le24(d, 6, w - 1); le24(d, 9, h - 1); le24(d, 12, Math.max(1, Math.round(durMs))); d[15] = 0x02 | 0x01; // no blending, dispose to background
    let o = 16; for (const c of f.chunks) { d.set(c[1], o); o += c[1].length; }
    parts.push(chunk('ANMF', d));
  }
  const size = 4 + parts.reduce((n, p) => n + p.length, 0), out = new Uint8Array(8 + size);
  out.set([82, 73, 70, 70], 0); out[4] = size & 255; out[5] = (size >> 8) & 255; out[6] = (size >> 16) & 255; out[7] = size >>> 24; out.set([87, 69, 66, 80], 8);
  let o = 12; for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
const canWebpEncode = () => { try { const c = makeCanvas(2, 2); return c.toDataURL('image/webp').startsWith('data:image/webp'); } catch (e) { return false; } };
/* frames of the export range, transparent, at the export scale or the sticker size */
function stickerFrame(f, k) {
  const full = compositeFrame(f, { skipPaper: true }), c = makeCanvas(Math.max(1, Math.round(state.w * k)), Math.max(1, Math.round(state.h * k)));
  const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; if (state.pixelArt) g.imageSmoothingEnabled = false; g.drawImage(full, 0, 0, c.width, c.height); return c;
}
async function exportSticker(fmt, scale, prog) {
  const fr = typeof anExportFrames === 'function' ? anExportFrames() : Array.from({ length: state.frameCount }, (_, i) => i), n = fr.length;
  const sticker = $('#expSticker') && $('#expSticker').checked, k = sticker ? STK.size / Math.max(state.w, state.h) : scale;
  const delay = 1000 / state.fps, base = (state.name || 'Untitled').replace(/[^\w\- ]+/g, '_');
  let w = 0, h = 0, out;
  if (fmt === 'apng') {
    const z = [];
    for (let i = 0; i < n; i++) {
      if (!exporting) throw new Error('cancelled');
      const c = stickerFrame(fr[i], k); w = c.width; h = c.height;
      z.push(await zlibOf(pngRows(c.getContext('2d').getImageData(0, 0, w, h).data, w, h)));
      prog.textContent = `Encoding ${i + 1} / ${n}`; await sleep(0);
    }
    out = new Blob([apngBuild(z, w, h, delay, $('#expLoop').checked ? 0 : 1)], { type: 'image/png' });
    download(out, base + (sticker ? '_sticker' : '') + '.png');
  } else {
    const frames = [];
    for (let i = 0; i < n; i++) {
      if (!exporting) throw new Error('cancelled');
      const c = stickerFrame(fr[i], k); w = c.width; h = c.height;
      const b = new Uint8Array(await (await canvasToBlob(c, 'image/webp')).arrayBuffer()), chunks = webpChunks(b);
      if (!chunks.length) throw new Error('this browser cannot make WebP pictures: choose Animated PNG');
      frames.push({ chunks }); prog.textContent = `Encoding ${i + 1} / ${n}`; await sleep(0);
    }
    out = new Blob([webpAnimBuild(frames, w, h, delay, $('#expLoop').checked ? 0 : 1)], { type: 'image/webp' });
    download(out, base + (sticker ? '_sticker' : '') + '.webp');
  }
  STK.last = out;
  return out;
}
function installSticker() {
  const sel = $('#expFormat'); if (!sel) return;
  if (!sel.querySelector('[value=apng]')) sel.insertAdjacentHTML('beforeend', '<option value="apng">Animated sticker (PNG, transparent)</option>' + (canWebpEncode() ? '<option value="webpanim">Animated sticker (WebP, transparent)</option>' : ''));
  const loop = $('#expLoop'), lab = loop && loop.closest('label');
  if (lab && !$('#expSticker')) lab.insertAdjacentHTML('afterend', '<label class="check" id="expStickerRow" hidden><input type="checkbox" id="expSticker" checked> Sticker size (512 px, for Telegram / Discord / WhatsApp)</label>');
  const sync = () => { const r = $('#expStickerRow'); if (r) r.hidden = !/^(apng|webpanim)$/.test(sel.value); };
  sel.addEventListener('change', sync); sync();
  const go = $('#expGo'), run0 = runExport;
  runExport = async function () {
    const fmt = $('#expFormat').value;
    if (fmt !== 'apng' && fmt !== 'webpanim') return run0.apply(this, arguments);
    const prog = $('#expProgress'); exporting = true; go.disabled = true;
    try { await exportSticker(fmt, +$('#expScale').value, prog); prog.textContent = 'Done.'; }
    catch (e) { prog.textContent = e.message === 'cancelled' ? 'Cancelled.' : 'Export failed: ' + e.message; }
    exporting = false; go.disabled = false;
  };
  go.onclick = () => runExport();
}
