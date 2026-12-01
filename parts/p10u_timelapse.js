/* ---------- time-lapse recording & video export ----------
   One recording per document: reset on New, loaded from / saved into the .sketchforge file (doc.timelapse).
   Modes: 'canvas'  = the flat picture;
          'view'    = the workspace as you see it: zoom, pan, rotation, cursor, tool, brush size, colour;
          'screen'  = real screen capture (getDisplayMedia; desktop browsers and the Electron app).
   Snapshots are taken after every edit, and in view / screen modes also when the view or the tool changes. */
const TL_KEY = 'sketchforge.tl.v1';
const TL = { on: true, mode: 'view', keep: true, out: { secs: 20, shape: 'auto', smooth: true, intro: true, label: true }, frames: [], gen: 0, max: 1200, last: 0, chain: Promise.resolve(), stream: null, video: null, timer: 0, cursor: null };
function tlPrefsLoad() { try { const o = JSON.parse(localStorage.getItem(TL_KEY) || 'null'); if (o) { TL.on = o.on !== false; if (['canvas', 'view', 'screen'].includes(o.mode)) TL.mode = o.mode === 'screen' ? 'view' : o.mode; TL.keep = o.keep !== false; if (o.out && typeof o.out === 'object') Object.assign(TL.out, o.out); } } catch (e) { /* ignore */ } }
function tlPrefsSave() { try { localStorage.setItem(TL_KEY, JSON.stringify({ on: TL.on, mode: TL.mode, keep: TL.keep, out: TL.out })); } catch (e) { /* ignore */ } }
const tlScreenSupported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);

/* ---- snapshot renderers ---- */
function tlRenderCanvas() {
  const k = Math.min(1, 960 / Math.max(state.w, state.h));
  const src = compositeFrame(state.frame, { scale: k });
  const c = makeCanvas(Math.max(2, Math.round(state.w * k) & ~1), Math.max(2, Math.round(state.h * k) & ~1));
  const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(src, 0, 0, c.width, c.height);
  return c;
}
/* The viewport as the user sees it, plus a cursor and a small HUD with tool / size / colour / zoom / angle. */
function tlRenderView() {
  const vr = vpRect();
  if (vr.width < 10 || vr.height < 10) return tlRenderCanvas();
  const k = Math.min(1, 1280 / vr.width), W = Math.max(2, Math.round(vr.width * k) & ~1), H = Math.max(2, Math.round(vr.height * k) & ~1);
  const c = makeCanvas(W, H), g = c.getContext('2d');
  g.fillStyle = getComputedStyle(viewport).backgroundColor || '#4b4b4b'; g.fillRect(0, 0, W, H);
  const m = vmat();
  g.save(); g.scale(k, k); g.transform(m.a, m.b, m.c, m.d, view.x, view.y);
  g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = 18 / view.scale;
  g.fillStyle = '#fff'; g.fillRect(0, 0, state.w, state.h); g.shadowColor = 'transparent';
  // the drawing at about the size it appears in the picture (not full resolution: huge pages made this very slow)
  g.drawImage(compositeFrame(state.frame, { scale: Math.min(1, view.scale * k * 1.25) }), 0, 0, state.w, state.h);
  if (stroke && bufCanvas) { g.globalAlpha = +bufCanvas.style.opacity || 1; g.drawImage(bufCanvas, 0, 0); g.globalAlpha = 1; }
  g.restore();
  // cursor: brush outline + crosshair
  const cur = TL.cursor;
  if (cur) {
    const x = cur.x * k, y = cur.y * k, def = TOOLDEF[state.tool] || {}, s = def.kind === 'brush' ? curSettings() : null;
    const r = def.kind === 'brush' && s ? Math.max(3, s.size * view.scale * k / 2) : 6;
    g.lineWidth = 1.5; g.strokeStyle = 'rgba(0,0,0,.7)'; g.beginPath(); g.arc(x, y, r + 1, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.moveTo(x, y - 4); g.lineTo(x, y + 4); g.stroke();
  }
  // HUD
  const def = TOOLDEF[state.tool] || { name: state.tool }, s = def.kind === 'brush' ? curSettings() : null;
  const fs = Math.max(11, Math.round(13 * Math.max(0.8, k))), pad = 8;
  g.font = `600 ${fs}px system-ui, sans-serif`; g.textBaseline = 'middle';
  const left = def.name + (def.kind === 'brush' && s ? `  ${Math.round(s.size)} px` : '');
  const right = `${Math.round(view.scale * 100)}%  ${Math.round(((view.rot % 360) + 360) % 360)}°${view.flip ? '  flipped' : ''}`;
  const pill = (txt, x, alignRight, swatch) => {
    const tw = g.measureText(txt).width + (swatch ? fs + 6 : 0), h = fs + 10, x0 = alignRight ? x - tw - pad * 2 : x;
    g.fillStyle = 'rgba(20,20,22,.72)'; g.beginPath(); g.roundRect ? g.roundRect(x0, pad, tw + pad * 2, h, h / 2) : g.rect(x0, pad, tw + pad * 2, h); g.fill();
    let tx = x0 + pad;
    if (swatch) { g.fillStyle = swatch; g.beginPath(); g.arc(tx + fs / 2, pad + h / 2, fs / 2 - 1, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1; g.stroke(); tx += fs + 6; }
    g.fillStyle = '#fff'; g.fillText(txt, tx, pad + h / 2 + 1);
  };
  pill(left, pad, false, def.kind === 'brush' && !def.erase ? state.color : null);
  pill(right, W - pad, true);
  return c;
}
function tlRenderScreen() {
  const v = TL.video;
  if (!v || !v.videoWidth) return tlRenderView();
  const k = Math.min(1, 1280 / v.videoWidth), c = makeCanvas(Math.max(2, Math.round(v.videoWidth * k) & ~1), Math.max(2, Math.round(v.videoHeight * k) & ~1));
  c.getContext('2d').drawImage(v, 0, 0, c.width, c.height);
  return c;
}

/* ---- capture ---- */
/* a snapshot waits for this much calm (ms): short enough to catch almost every stroke (a smooth speed-paint video),
   longer on big pages where one snapshot costs more */
const tlQuietMs = () => state.w * state.h >= 4e6 ? 1500 : 900;
function tlCapture(force) {
  if (!TL.on || TL.restoring || exporting || (typeof state === 'undefined')) return;
  const now = performance.now();
  if (!force && now - TL.last < 150) { clearTimeout(TL.trail); TL.trail = setTimeout(() => tlCapture(true), 200); return; } /* never lose the last edit */
  TL.last = now;
  const gen = TL.gen;
  const idle = () => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(r, { timeout: 3000 }) : setTimeout(r, 60)));
  TL.chain = TL.chain.then(async () => {
    try {
      await idle(); // let drawing go first
      for (let i = 0; i < 400 && !TL.hurry && (stroke || active || !inputQuiet(tlQuietMs())); i++) await new Promise(r => setTimeout(r, 150)); // wait for a real pause (up to a minute): never while drawing, hovering or picking a colour
      if (gen !== TL.gen) return; // a new / other file was opened meanwhile
      const c = TL.mode === 'screen' ? tlRenderScreen() : TL.mode === 'view' ? tlRenderView() : tlRenderCanvas();
      const b = await canvasToBlob(c, 'image/jpeg');
      if (gen !== TL.gen) return;
      TL.frames.push({ b, w: c.width, h: c.height, t: Date.now() });
      if (TL.frames.length > TL.max) TL.frames = TL.frames.filter((_, i) => i % 2 === 0 || i === TL.frames.length - 1);
      tlUpdateBtn();
    } catch (e) { /* ignore capture errors */ }
  });
}
/* View / tool changes only matter for the workspace and screen modes; throttled. */
function tlViewChanged() {
  if (!TL.on || TL.restoring || TL.mode === 'canvas') return;
  clearTimeout(TL.vt); TL.vt = setTimeout(() => tlCapture(true), 250);
}
async function tlStartScreen() {
  if (!tlScreenSupported()) throw new Error('Screen recording is not supported here (use Workspace view)');
  const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 5 }, audio: false, preferCurrentTab: true, selfBrowserSurface: 'include' });
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = stream; await v.play();
  TL.stream = stream; TL.video = v;
  stream.getVideoTracks()[0].addEventListener('ended', () => { tlStopScreen(); if (TL.mode === 'screen') { TL.mode = 'view'; tlPrefsSave(); tlUpdateBtn(); toast('Screen sharing stopped — time-lapse continues in Workspace view'); } });
  clearInterval(TL.timer); TL.timer = setInterval(() => { if (TL.on && TL.mode === 'screen') tlCapture(true); }, 1000);
}
function tlStopScreen() {
  clearInterval(TL.timer); TL.timer = 0;
  if (TL.stream) TL.stream.getTracks().forEach(t => t.stop());
  TL.stream = null; TL.video = null;
}
async function tlSetMode(mode) {
  if (mode === 'screen') {
    try { if (!TL.stream) await tlStartScreen(); }
    catch (e) { toast(e.name === 'NotAllowedError' ? 'Screen recording was not allowed' : e.message); mode = 'view'; }
  } else tlStopScreen();
  TL.mode = mode; tlPrefsSave(); tlUpdateBtn(); tlCapture(true);
  const sel = $('#tlMode'); if (sel) sel.value = mode;
}
function tlSetOn(on) {
  TL.on = !!on; tlPrefsSave();
  if (TL.on) tlCapture(true);
  else if (TL.mode === 'screen') tlStopScreen();
  tlUpdateBtn();
}
function tlUpdateBtn() {
  const b = $('#tlBtn'); if (!b) return;
  b.querySelector('.lbl').textContent = (TL.on ? '● REC ' : '○ ') + 'Time-lapse ' + TL.frames.length;
  b.classList.toggle('rec', TL.on);
  b.title = TL.on ? 'Time-lapse is recording (' + ({ canvas: 'canvas only', view: 'workspace view', screen: 'whole screen' })[TL.mode] + '). Click to stop, ▾ for options / export.' : 'Time-lapse is off. Click to record, ▾ for options / export.';
}
function tlReset() { TL.gen++; TL.frames = []; TL.lastVideo = null; clearTimeout(TL.vt); clearTimeout(TL.trail); tlUpdateBtn(); }
/* resolves once pending snapshots are stored (used by save and tests) */
async function tlIdle() { await new Promise(r => setTimeout(r, 450)); await tlFlush(); }
/* a pending snapshot is taken now instead of waiting for a pause (export / tests) */
async function tlFlush() { TL.hurry = true; try { await TL.chain; } finally { TL.hurry = false; } }

/* ---- per-document storage (inside the .sketchforge file) ---- */
async function tlSerialize(frames) {
  if (!TL.keep) return null;
  if (!frames) frames = TL.frames.slice(); // saving never waits for a snapshot that is waiting for a pause (it joins the next save)
  if (!frames || !frames.length) return null;
  const toURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(b); });
  // each snapshot is encoded once (the session autosave serialises often)
  return { mode: TL.mode, frames: await Promise.all(frames.map(async f => ({ w: f.w, h: f.h, t: f.t, d: f.d || (f.d = await toURL(f.b)) }))) };
}
async function tlRestore(data) {
  tlReset();
  if (!data || !Array.isArray(data.frames)) return;
  TL.restoring = true; // no live snapshots may slip in between the restored ones
  const out = [];
  for (const f of data.frames) {
    try { const b = await (await fetch(f.d)).blob(); out.push({ b, w: f.w, h: f.h, t: f.t }); } catch (e) { /* skip a broken frame */ }
  }
  TL.frames = out; TL.restoring = false; clearTimeout(TL.vt); clearTimeout(TL.trail);
  tlUpdateBtn();
}

/* ---- export: a "speed paint" video (3.11) ----
   Snapshots are spread over the chosen length; with "smooth", each output frame blends the two snapshots around it,
   so new strokes fade in instead of jumping. Optional: the finished picture first (a 1 s hook, like speed-paint
   videos), a small "Inkvessa Draw ×N" label (N = real drawing time / video length), and a video shape for social
   sites (square, vertical 9:16, wide 16:9). The last picture is held 2 s. */
/* pure: output frame i of `frames` → the snapshots a, b around it and the mix t (0 = a, 1 = b) */
function tlPlan(n, frames, smooth) {
  const out = [];
  for (let i = 0; i < frames; i++) {
    const pos = frames > 1 ? i * (n - 1) / (frames - 1) : n - 1, a = Math.min(n - 1, Math.floor(pos)), b = Math.min(n - 1, a + 1);
    out.push(smooth ? { a, b, t: +(pos - a).toFixed(4) } : { a: Math.round(pos), b: Math.round(pos), t: 0 });
  }
  return out;
}
/* pure: real drawing time (ms) from snapshot times; a gap longer than `cap` (a break) counts as `cap` */
function tlRealMs(ts, cap = 60000) {
  let ms = 0;
  for (let i = 1; i < ts.length; i++) if (ts[i] && ts[i - 1]) ms += Math.min(cap, Math.max(0, ts[i] - ts[i - 1]));
  return ms;
}
/* pure: the speed label, '' when it is not worth showing */
const tlSpeedText = (realMs, videoMs) => { const k = videoMs > 0 ? realMs / videoMs : 0; return k >= 2 ? '×' + (k >= 10 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, '')) : ''; };
/* pure: video size for a shape; w, h = the largest snapshot (sizes are even, as video encoders want) */
function tlFit(w, h, shape) {
  const even = v => Math.max(2, Math.round(v) & ~1);
  if (shape === 'vertical') return { w: 720, h: 1280 };
  if (shape === 'wide') return { w: 1280, h: 720 };
  if (shape === 'square') { const s = Math.min(1080, Math.max(w, h)); return { w: even(s), h: even(s) }; }
  return { w: even(w), h: even(h) };
}
async function tlExport(opts, prog) {
  if (typeof opts === 'number') opts = { secs: opts };
  const o = Object.assign({}, TL.out, opts);
  if (!window.MediaRecorder) throw new Error('Video recording is not supported in this browser');
  await tlFlush();
  const all = TL.frames;
  if (all.length < 2) throw new Error('Nothing recorded yet — draw something first');
  const fps = 30, n = Math.max(2, Math.round(o.secs * fps)), plan = tlPlan(all.length, n, o.smooth);
  const { w, h } = tlFit(Math.max(...all.map(f => f.w)), Math.max(...all.map(f => f.h)), o.shape);
  const speed = tlSpeedText(tlRealMs(all.map(f => f.t)), o.secs * 1000), label = o.label ? 'Inkvessa Draw' + (speed ? '  ' + speed : '') : '';
  const cv = makeCanvas(w, h), g = cv.getContext('2d');
  const stream = cv.captureStream(0), track = stream.getVideoTracks()[0];
  const mime = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
  const ext = mime.startsWith('video/mp4') ? 'mp4' : 'webm';
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 8e6 });
  const chunks = []; rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  const done = new Promise(r => { rec.onstop = r; });
  // decoded snapshots: only the few in use are kept
  const bms = new Map();
  const bm = async i => { if (!bms.has(i)) { bms.set(i, await createImageBitmap(all[i].b)); for (const k of [...bms.keys()]) if (k < i - 1) { const x = bms.get(k); x.close && x.close(); bms.delete(k); } } return bms.get(i); };
  const put = (im, alpha) => { const k = Math.min(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k; g.globalAlpha = alpha; g.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh); g.globalAlpha = 1; };
  const tag = () => {
    if (!label) return;
    const fs = Math.max(12, Math.round(Math.min(w, h) / 34)), pad = Math.round(fs * 0.6);
    g.font = `700 ${fs}px system-ui, sans-serif`; g.textBaseline = 'middle';
    const tw = g.measureText(label).width, bw = tw + pad * 2, bh = fs + pad, x = w - bw - pad, y = h - bh - pad;
    g.fillStyle = 'rgba(12,13,22,.62)'; g.beginPath(); g.roundRect ? g.roundRect(x, y, bw, bh, bh / 2) : g.rect(x, y, bw, bh); g.fill();
    g.fillStyle = '#fff'; g.fillText(label, x + pad, y + bh / 2 + 1);
  };
  // empty bars (a wide picture in a vertical video) get a soft, dark, blurred copy of the picture: halved step by step
  // to 1/32 and grown back the same way (a cheap blur every browser can do; one big step gives blocky stairs)
  const lv = [2, 4, 8, 16, 32].map(d => makeCanvas(Math.max(2, Math.round(w / d)), Math.max(2, Math.round(h / d))));
  const back = im => {
    const k = Math.max(w / im.width, h / im.height);
    if (Math.abs(im.width / im.height - w / h) < 0.05) return false;
    const c0 = lv[0], g0 = c0.getContext('2d');
    g0.drawImage(im, (w - im.width * k) / 4, (h - im.height * k) / 4, im.width * k / 2, im.height * k / 2);
    for (let i = 1; i < lv.length; i++) lv[i].getContext('2d').drawImage(lv[i - 1], 0, 0, lv[i].width, lv[i].height);
    for (let i = lv.length - 1; i > 0; i--) lv[i - 1].getContext('2d').drawImage(lv[i], 0, 0, lv[i - 1].width, lv[i - 1].height);
    g.drawImage(c0, 0, 0, w, h); g.fillStyle = 'rgba(10,10,16,.55)'; g.fillRect(0, 0, w, h);
    return true;
  };
  const show = async (a, b, t) => {
    const A = await bm(a);
    if (!back(A)) { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); }
    put(A, 1); if (t > 0.01 && b !== a) put(await bm(b), t);
    tag(); track.requestFrame();
  };
  // frames go out on a steady 30 fps clock, so the video plays smoothly whatever the decoding time
  const step = 1000 / fps; let t0 = 0;
  const tick = async k => { const due = t0 + k * step, wait = due - performance.now(); if (wait > 1) await new Promise(r => setTimeout(r, wait)); };
  rec.start(); t0 = performance.now(); let k = 0;
  if (o.intro) { for (let i = 0; i < fps; i++) { await show(all.length - 1, all.length - 1, 0); await tick(++k); } }
  for (let i = 0; i < n; i++) {
    const p = plan[i]; await show(p.a, p.b, p.t); await tick(++k);
    if (i % 10 === 0) prog.textContent = `Making the video… ${Math.round(i * 100 / n)}%`;
  }
  for (let i = 0; i < fps * 2; i++) { await show(all.length - 1, all.length - 1, 0); await tick(++k); } // hold the final picture 2 s
  rec.stop(); await done;
  for (const x of bms.values()) x.close && x.close();
  const blob = new Blob(chunks, { type: mime.split(';')[0] }), name = (state.name || 'Untitled').replace(/[^\w\- ]+/g, '_') + '_speedpaint.' + ext;
  TL.lastVideo = { blob, name };
  if (!o.noDownload) download(blob, name);
  return ext;
}

/* ---- dialog ---- */
function openTimelapse() {
  let d = $('#tlDialog');
  if (!d) {
    d = document.createElement('dialog'); d.id = 'tlDialog'; d.className = 'csdlg';
    d.innerHTML = `<form method="dialog"><h5>Time-lapse</h5>
      <p class="muted small" id="tlInfo" style="margin:0 0 8px"></p>
      <label style="grid-template-columns:96px 1fr"><span>Recording</span><span><input type="checkbox" id="tlOn"> record while I draw</span></label>
      <label style="grid-template-columns:96px 1fr"><span>Record</span><select id="tlMode">
        <option value="view">Workspace view — zoom, rotation, tool, cursor</option>
        <option value="screen">Whole screen (asks permission)</option>
        <option value="canvas">Canvas only</option></select></label>
      <p class="muted small" id="tlModeHint" style="margin:2px 0 8px"></p>
      <label style="grid-template-columns:96px 1fr"><span>File</span><span><input type="checkbox" id="tlKeep"> keep this time-lapse inside the saved .sketchforge file</span></label>
      <h5 style="margin-top:10px">Speed-paint video</h5>
      <label><span>Video length</span><input type="range" id="tlSecs" min="3" max="90" value="20"><output id="tlSecsV">20 s</output></label>
      <label style="grid-template-columns:96px 1fr"><span>Shape</span><select id="tlShape">
        <option value="auto">As recorded</option>
        <option value="vertical">Vertical 9:16 (TikTok, Reels, Shorts)</option>
        <option value="square">Square 1:1 (Instagram post)</option>
        <option value="wide">Wide 16:9 (YouTube)</option></select></label>
      <label style="grid-template-columns:96px 1fr"><span></span><span><input type="checkbox" id="tlSmooth"> smooth: strokes fade in (no jumps)</span></label>
      <label style="grid-template-columns:96px 1fr"><span></span><span><input type="checkbox" id="tlIntro"> show the finished picture first (1 s)</span></label>
      <label style="grid-template-columns:96px 1fr"><span></span><span><input type="checkbox" id="tlLabel"> show speed and app name <span class="muted" id="tlSpeedV"></span></span></label>
      <p class="muted small" id="tlProg" style="min-height:1.2em"></p>
      <div class="dialog-actions"><button type="button" id="tlClear">Clear</button><button type="button" id="tlClose">Close</button><button type="button" id="tlShare" hidden>📤 Share video</button><button type="button" id="tlGo" class="primary">Export video</button></div></form>`;
    document.body.appendChild(d);
    $('#tlSecs').oninput = () => { TL.out.secs = +$('#tlSecs').value; $('#tlSecsV').textContent = TL.out.secs + ' s'; tlSpeedInfo(); tlPrefsSave(); };
    $('#tlShape').onchange = e => { TL.out.shape = e.target.value; tlPrefsSave(); };
    for (const [id, k] of [['tlSmooth', 'smooth'], ['tlIntro', 'intro'], ['tlLabel', 'label']]) $('#' + id).onchange = e => { TL.out[k] = e.target.checked; tlPrefsSave(); };
    $('#tlOn').onchange = e => tlSetOn(e.target.checked);
    $('#tlMode').onchange = async e => { await tlSetMode(e.target.value); tlDlgInfo(); };
    $('#tlKeep').onchange = e => { TL.keep = e.target.checked; tlPrefsSave(); };
    $('#tlClear').onclick = () => { if (confirm('Delete the recorded time-lapse of this file?')) { tlReset(); tlDlgInfo(); $('#tlInfo').textContent = 'Cleared.'; } };
    $('#tlClose').onclick = () => d.close();
    $('#tlShare').onclick = tlShare;
    $('#tlGo').onclick = async () => {
      $('#tlGo').disabled = true; exporting = true;
      try { const ext = await tlExport({ secs: +$('#tlSecs').value }, $('#tlProg')); $('#tlProg').textContent = 'Done — saved as .' + ext + (tlCanShare() ? '. Press 📤 Share video to post it.' : ''); tlShareBtn(); }
      catch (e) { $('#tlProg').textContent = e.message; }
      exporting = false; $('#tlGo').disabled = false;
    };
  }
  $('#tlOn').checked = TL.on; $('#tlKeep').checked = TL.keep;
  $('#tlSecs').value = TL.out.secs; $('#tlSecsV').textContent = TL.out.secs + ' s'; $('#tlShape').value = TL.out.shape;
  $('#tlSmooth').checked = TL.out.smooth; $('#tlIntro').checked = TL.out.intro; $('#tlLabel').checked = TL.out.label; $('#tlMode').value = TL.mode; $('#tlProg').textContent = ''; tlShareBtn();
  $('#tlMode').querySelector('[value=screen]').disabled = !tlScreenSupported();
  tlDlgInfo();
  d.showModal();
}
/* 📤 Share video (3.12): the last exported speed-paint video, to TikTok / Instagram / Photos… (shareFile, p10zy_mobile) */
const tlCanShare = () => typeof canShareFiles === 'function' && canShareFiles(TL.lastVideo ? TL.lastVideo.blob.type : 'video/mp4');
function tlShareBtn() { const b = $('#tlShare'); if (b) b.hidden = !(TL.lastVideo && tlCanShare()); }
const TL_SHARE_TEXT = () => 'Drawn in Inkvessa Draw ✏️ #speedpaint #digitalart' + (typeof siteUrl === 'function' && siteUrl() ? ' ' + siteUrl() + '/' : '');
async function tlShare() {
  const v = TL.lastVideo; if (!v) return;
  try { if (!(await shareFile(v.blob, v.name, TL_SHARE_TEXT()))) toast('This device cannot share files: the video was saved, post it from your files'); }
  catch (e) { toast('Could not share: ' + (e.message || e)); }
}
function tlSpeedInfo() {
  const e = $('#tlSpeedV'); if (!e) return;
  e.textContent = tlSpeedText(tlRealMs(TL.frames.map(f => f.t)), TL.out.secs * 1000) || 'not shown when under ×2';
}
function tlDlgInfo() {
  tlSpeedInfo();
  const i = $('#tlInfo'); if (!i) return;
  i.textContent = `"${state.name}": ${TL.frames.length} snapshots (one per stroke / edit${TL.mode !== 'canvas' ? ', zoom, rotation and tool change' : ''}, up to ${TL.max}). Each file has its own time-lapse.`;
  $('#tlModeHint').textContent = TL.mode === 'screen' ? 'Records the real screen (menus, panels, everything) once a second and after each edit. Stop sharing to switch back to Workspace view.'
    : TL.mode === 'view' ? 'Records the canvas as you see it — zoom, pan, rotation — with the cursor, current tool, brush size and colour.'
    : 'Records only the picture, always upright and full size.';
  if (!tlScreenSupported()) $('#tlModeHint').textContent += ' (Whole screen is not available on this device.)';
}
function installTimelapse() {
  tlPrefsLoad();
  CMD.timelapse = openTimelapse;
  CMD.tlToggle = () => { tlSetOn(!TL.on); toast('Time-lapse recording ' + (TL.on ? 'on' : 'off')); };
  MENUS[0][1].push('-', ['Time-lapse…', 'timelapse'], ['Time-lapse recording on / off', 'tlToggle']);
  const b = document.createElement('button'); b.id = 'tlBtn';
  b.innerHTML = '<span class="lbl"></span><span class="caret">▾</span>';
  b.onclick = e => { if (e.target.classList.contains('caret')) openTimelapse(); else CMD.tlToggle(); };
  $('#cmdbar').insertBefore(b, $('#pageBar') || null);
  viewport.addEventListener('pointermove', e => { const r = vpRect(); TL.cursor = { x: e.clientX - r.left, y: e.clientY - r.top }; }, { passive: true });
  viewport.addEventListener('pointerleave', () => { TL.cursor = null; });
  tlUpdateBtn(); buildMenus();
  setTimeout(() => tlCapture(true), 500);
}
