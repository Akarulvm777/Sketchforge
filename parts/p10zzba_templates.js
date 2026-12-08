/* ---------- Starter templates (3.14, Home › Starter templates) ----------
   Ready-made files to start from in one tap. Each builds a normal new document (new tab) with a "Guide" draft layer
   (draft = not exported, not printed) holding the help lines and labels, and the layers to draw on:
   • bounce: a bouncing ball on a vector layer — 3 drawn keys (up, squashed on the ground, up) and the frames between
     made by Shape tween (p10pcc), ready to play; • strip: a 4-panel comic strip with its panels on a "Panels" layer;
   • stickers: a 3 × 3 sticker sheet (cut guides), transparent export ready; • turnaround: a character turnaround
   sheet (front, 3/4, side, 3/4 back, back) with height lines; • speedpaint: a vertical 1080 × 1920 page for
   TikTok / Reels with time-lapse recording on and the vertical video shape chosen. */
const TEMPLATES = [
  { id: 'bounce', ico: '⚽', name: 'Bouncing ball', sub: 'Animation, ready to play' },
  { id: 'strip', ico: '🗯', name: '4-panel comic', sub: 'Panels drawn for you' },
  { id: 'stickers', ico: '🏷', name: 'Sticker sheet', sub: '9 stickers, cut lines' },
  { id: 'turnaround', ico: '🧍', name: 'Character turnaround', sub: 'Front, side, back' },
  { id: 'speedpaint', ico: '📱', name: 'Speed paint (vertical)', sub: 'TikTok / Reels, REC on' }
];
/* pure: the rectangles of an n-row strip with a gutter (page w × h, margin m, gap g) */
function tplPanels(w, h, rows, m, g) {
  const ph = (h - 2 * m - (rows - 1) * g) / rows, out = [];
  for (let i = 0; i < rows; i++) out.push({ x: m, y: m + i * (ph + g), w: w - 2 * m, h: ph });
  return out;
}
/* pure: an ellipse as a closed line of points [x, y, pressure] */
function tplEllipse(cx, cy, rx, ry, n = 48) {
  const p = []; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2; p.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t), 0.8]); } return p;
}
function tplGuide(name = 'Guide (not exported)') {
  const l = createLayer(name); l.draft = true; l.opacity = 0.8;
  state.layers.splice(1, 0, l); // just above the paper
  return l.cels.get(0).getContext('2d');
}
function tplLayer(name) { const l = createLayer(name); state.layers.push(l); state.activeId = l.id; return l; }
function tplLabel(g, txt, x, y, size = 28, align = 'center') { g.save(); g.fillStyle = '#6a8fb5'; g.font = `600 ${size}px system-ui, sans-serif`; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(txt, x, y); g.restore(); }
function tplStart(id) {
  if (typeof hubClose === 'function') hubClose();
  const t = TEMPLATES.find(x => x.id === id); if (!t) return;
  if (id === 'bounce') {
    newDocument(1280, 720, 13, 12, false, 'Bouncing ball'); state.playIn = 0; state.playOut = 11; // frame 13 = frame 1: the loop plays 1–12
    state.layers = state.layers.filter(l => l.paper);
    const g = tplGuide(); g.strokeStyle = '#6a8fb5'; g.lineWidth = 3; g.beginPath(); g.moveTo(80, 620); g.lineTo(1200, 620); g.stroke();
    tplLabel(g, 'Press ▶ Play. Change the 3 balls on frames 1, 7 and 13 (vector layer), then Animation › ✨ Shape tween again.', 640, 680, 20);
    const l = tplLayer('Ball (vector)'); l.vector = true; l.cels = new Map();
    const pen = { ...settings.pen, size: 8 };
    for (const [f, cx, cy, rx, ry] of [[0, 300, 200, 70, 70], [6, 640, 585, 92, 35], [12, 980, 200, 70, 70]]) {
      const c = makeCel(false); c._vec = [{ s: pen, color: '#e0442a', pts: tplEllipse(cx, cy, rx, ry) }]; vecRender(c); l.cels.set(f, c);
    }
    const g2 = tplLayer('Ground').cels.get(0).getContext('2d'); g2.fillStyle = '#c9b48a'; g2.fillRect(0, 620, 1280, 100);
    state.layers.push(state.layers.splice(state.layers.indexOf(l), 1)[0]); state.activeId = l.id; // the ball on top
    const gl = state.layers.find(x => x.draft); state.layers.push(state.layers.splice(state.layers.indexOf(gl), 1)[0]); // the guide on top: its text stays readable
    bindAll(0); state.frame = 0; shapeTweenRun(0); state.frame = 6; shapeTweenRun(0); state.frame = 0;
    toast('Press ▶ to play the bouncing ball. Its in-between drawings were made by Animation › ✨ Shape tween.', 5000);
    if (typeof setMode === 'function') setMode('anim', true);
  } else if (id === 'strip') {
    newDocument(1200, 3600, 1, 12, false, '4-panel comic'); state.projectType = 'comic';
    state.layers = state.layers.filter(l => l.paper);
    const P = tplPanels(1200, 3600, 4, 80, 50), panels = tplLayer('Panels').cels.get(0).getContext('2d');
    panels.strokeStyle = '#111'; panels.lineWidth = 8; P.forEach(r => panels.strokeRect(r.x, r.y, r.w, r.h));
    const g = tplGuide(); P.forEach((r, i) => tplLabel(g, ['1 · Set-up', '2 · Build-up', '3 · Twist', '4 · Punchline'][i], r.x + 24, r.y + 40, 30, 'left'));
    tplLayer('Colour'); tplLayer('Ink'); tplLayer('Text & balloons'); state.activeId = state.layers[state.layers.length - 2].id;
  } else if (id === 'stickers') {
    newDocument(2048, 2048, 1, 12, false, 'Sticker sheet');
    state.layers = state.layers.filter(l => l.paper);
    const g = tplGuide(), s = 2048 / 3; g.strokeStyle = '#6a8fb5'; g.lineWidth = 4; g.setLineDash([18, 14]);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { g.beginPath(); g.roundRect ? g.roundRect(i * s + 40, j * s + 40, s - 80, s - 80, 60) : g.rect(i * s + 40, j * s + 40, s - 80, s - 80); g.stroke(); }
    tplLabel(g, 'One sticker per box · export with File › Export PNG (transparent: hide the paper)', 1024, 20, 26);
    tplLayer('Colour'); tplLayer('Ink'); tplLayer('White border'); state.activeId = state.layers[state.layers.length - 2].id;
  } else if (id === 'turnaround') {
    newDocument(2600, 1300, 1, 12, false, 'Character turnaround');
    state.layers = state.layers.filter(l => l.paper);
    const g = tplGuide(), cols = ['Front', '3/4', 'Side', '3/4 back', 'Back'], top = 140, foot = 1200, head = (foot - top) / 7.5;
    g.strokeStyle = '#9db6cf'; g.lineWidth = 2;
    for (let k = 0; k <= 7; k++) { const y = top + k * head; g.beginPath(); g.moveTo(40, y); g.lineTo(2560, y); g.stroke(); }
    g.beginPath(); g.moveTo(40, foot); g.lineTo(2560, foot); g.stroke();
    [['Top of head', top], ['Chin', top + head], ['Shoulders', top + head * 1.5], ['Waist', top + head * 3], ['Hips', top + head * 4], ['Knees', top + head * 5.6], ['Feet', foot]]
      .forEach(([t, y]) => tplLabel(g, t, 48, y - 18, 28, 'left'));
    cols.forEach((t, i) => { const x = 260 + i * 490; tplLabel(g, t, x, 80, 34); g.save(); g.setLineDash([10, 10]); g.beginPath(); g.moveTo(x, top); g.lineTo(x, foot); g.stroke(); g.restore(); });
    tplLayer('Sketch'); tplLayer('Ink'); tplLayer('Colour'); state.activeId = state.layers[2].id;
  } else if (id === 'speedpaint') {
    newDocument(1080, 1920, 1, 12, false, 'Speed paint');
    if (typeof TL === 'object') { if (!TL.on && typeof tlSetOn === 'function') tlSetOn(true); TL.out.shape = 'vertical'; if (typeof tlPrefsSave === 'function') tlPrefsSave(); }
    toast('Time-lapse is recording. When you are done: REC ▾ › Export video (vertical, ready for TikTok / Reels).', 5000);
  }
  history.undo.length = 0; history.redo.length = 0; dirty = false;
  bindAll(state.frame); refreshAll(); syncTab(); fit();
}
/* first start: "What do you want to make?" (tour card of p10zx) → a ready file and, where there is one, its guide */
function makeStart(kind) {
  if (kind === 'illust') { newDocument(1600, 1600, 1, 12, false, 'My first drawing'); if (typeof tutStart === 'function') tutStart('first'); return; }
  if (kind === 'comic') { tplStart('strip'); toast('A 4-panel comic is ready: draw on the Ink layer, then add balloons with the Text tool. Help › 📚 Tutorials › Manga page shows more.', 6000); return; }
  if (kind === 'anim') { tplStart('bounce'); toast('Press ▶ to play the bouncing ball, then draw your own frames. Help › 📚 Tutorials › Make an animation walks you through it.', 6000); return; }
  if (kind === 'pixel') { pixelNew('art', { size: 32, palette: 1 }); toast('A 32 × 32 pixel canvas: zoom in and draw with the Pixel pen. Help › 📚 Tutorials › Pixel art shows more.', 6000); return; }
  if (kind === 'sprite') { pixelNew('sprite', { fw: 32, frames: 8, fps: 8, palette: 1 }); toast('8 frames of 32 × 32: draw one pose per frame (onion skin shows the last one), press ▶ to play. Pixel › Export sprite sheet makes a game-ready sheet.', 7000); return; }
  if (kind === 'game') { pixelNew('tiles', { tile: 16, cols: 8, rows: 8, palette: 3 }); toast('A tileset of 16 × 16 tiles. Pixel › Tile preview checks that a tile repeats without seams.', 6000); return; }
  if (kind === 'stickers') { tplStart('stickers'); toast('One sticker per box. When it moves: Animation › Export animation › Animated sticker.', 6000); return; }
}
/* 3.19: one-click starters from the website: app/?start=<kind or template id> (studio.html passes its own ?start= on).
   Pure check: which start to run, or null. */
const START_KINDS = ['illust', 'comic', 'anim', 'pixel', 'sprite', 'game', 'stickers'];
function startParam(search) {
  const v = (new URLSearchParams(search || '').get('start') || '').toLowerCase();
  if (START_KINDS.includes(v)) return { kind: v };
  if (TEMPLATES.some(t => t.id === v)) return { tpl: v };
  return null;
}
function startFromUrl() {
  const s = startParam(location.search); if (!s) return;
  if (typeof tutState === 'object') { tutState.seen = true; if (typeof tutSave === 'function') tutSave(); } // the starter replaces the "what do you want to make?" card
  const go = () => {
    const w = document.getElementById('tutWelcome'); if (w) w.remove();
    if (typeof hubClose === 'function') try { hubClose(); } catch (e) { /* no hub */ }
    if (s.kind) makeStart(s.kind); else tplStart(s.tpl);
    try { window.history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* file:// */ }
  };
  const wait = () => window.__sketchforgeReady && !document.getElementById('sfWelcome') ? setTimeout(go, 200) : setTimeout(wait, 150);
  wait();
}
function installTemplates() {
  startFromUrl();
  CMD.templates = () => { if (typeof hubOpen === 'function') hubOpen('home'); };
  for (const t of TEMPLATES) CMD['tpl_' + t.id] = () => tplStart(t.id);
  const F = MENUS.find(m => m[0] === 'File');
  if (F && !F[1].some(x => Array.isArray(x) && x[1] === 'tpl_bounce')) {
    const i = F[1].findIndex(x => Array.isArray(x) && /manga page/i.test(x[0]));
    F[1].splice(i < 0 ? 2 : i + 1, 0, ...TEMPLATES.map(t => [`${t.ico} Template: ${t.name}`, 'tpl_' + t.id]));
  }
}
