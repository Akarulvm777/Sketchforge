/* ---------- Animation upgrades (3.17) ----------
   • Easing curve (Animation › 〰 Easing curve…, timeline right-click on a tween): a curve with two handles to drag, like
     a CSS cubic-bezier, with presets (ease in / out / in-out, back = overshoot, snap…). Stored on the tween's keyframe as
     _xf.curve = [x1, y1, x2, y2] (saved with xf); frameParams uses it through easeT (bezierEase, p02). The live preview
     dot shows the motion. The old numeric ease stays for files without a curve.
   • Walk cycle guide (Animation › 🚶 Walk cycle guide…): a draft layer "Walk guide" (never exported) with a stick
     figure for each frame of an 8- or 12-frame walk (contact, down, passing, up), in place or moving across the page,
     to draw over. walkPose (pure) gives the joints. */
const EASE_PRESETS = [
  ['Linear', [0, 0, 1, 1]], ['Ease in (slow start)', [0.42, 0, 1, 1]], ['Ease out (slow end)', [0, 0, 0.58, 1]],
  ['Ease in-out', [0.42, 0, 0.58, 1]], ['Strong ease out', [0.16, 1, 0.3, 1]], ['Back (overshoot)', [0.34, 1.56, 0.64, 1]],
  ['Anticipate (back first)', [0.36, -0.5, 0.7, 1]], ['Snap', [0.9, 0, 0.1, 1]]
];
function easeTarget() { // the keyframe that starts the tween under the playhead
  const l = activeLayer(); if (!l) return null; const k = keyAt(l, state.frame);
  if (k === null || !xfOf(l.cels.get(k)).tween) return null;
  return { l, k, cel: l.cels.get(k) };
}
function easeDialog() {
  const T = easeTarget(); if (!T) { toast('Select a frame inside a tween first (Move tool: keyframes, then Tween)'); return; }
  const x0 = xfOf(T.cel), start = x0.curve ? x0.curve.slice() : (x0.ease > 0 ? [0, 0, 0.58, 1] : x0.ease < 0 ? [0.42, 0, 1, 1] : [0, 0, 1, 1]);
  let cur = start.slice();
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'easeDlg';
  d.innerHTML = `<form method="dialog"><h5>〰 Easing curve</h5><p class="muted small" style="margin:0 0 6px">Drag the two round handles. Steep = fast, flat = slow. Above the box = overshoot.</p>
    <div class="easewrap"><canvas class="easecv" width="240" height="240"></canvas><div class="easeprev"><i></i></div></div>
    <div class="easepre">${EASE_PRESETS.map((p, i) => `<button type="button" data-p="${i}">${escHtml(p[0])}</button>`).join('')}</div>
    <div class="dialog-actions"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="ok" class="primary">Use this curve</button></div></form>`;
  document.body.appendChild(d);
  const cv = d.querySelector('canvas'), g = cv.getContext('2d'), P = 40, W = 160; // box from (P, P) to (P+W, P+W); y up
  const toPx = (x, y) => [P + x * W, P + W - y * W], fromPx = (X, Y) => [clamp((X - P) / W, 0, 1), clamp((P + W - Y) / W, -0.75, 1.75)];
  const draw = () => {
    g.clearRect(0, 0, 240, 240); g.fillStyle = 'rgba(128,128,128,.12)'; g.fillRect(P, P, W, W);
    g.strokeStyle = 'rgba(128,128,128,.35)'; g.lineWidth = 1; g.strokeRect(P + 0.5, P + 0.5, W, W);
    const [a, b] = [toPx(0, 0), toPx(1, 1)], h1 = toPx(cur[0], cur[1]), h2 = toPx(cur[2], cur[3]);
    g.strokeStyle = '#888'; g.beginPath(); g.moveTo(...a); g.lineTo(...h1); g.moveTo(...b); g.lineTo(...h2); g.stroke();
    g.strokeStyle = '#e0a06a'; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, p = toPx(t, bezierEase(t, cur)); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke();
    for (const h of [h1, h2]) { g.fillStyle = '#fff'; g.strokeStyle = '#e0a06a'; g.lineWidth = 2; g.beginPath(); g.arc(h[0], h[1], 7, 0, 7); g.fill(); g.stroke(); }
  };
  let drag = -1;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 240 / r.width, (e.clientY - r.top) * 240 / r.height]; };
  cv.onpointerdown = e => { const [X, Y] = pos(e), h = [toPx(cur[0], cur[1]), toPx(cur[2], cur[3])].map(p => Math.hypot(p[0] - X, p[1] - Y)); drag = h[0] < h[1] ? 0 : 1; if (h[drag] > 30) drag = -1; else cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (drag < 0) return; const [x, y] = fromPx(...pos(e)); cur[drag * 2] = +x.toFixed(3); cur[drag * 2 + 1] = +y.toFixed(3); draw(); };
  cv.onpointerup = () => { drag = -1; };
  d.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { cur = EASE_PRESETS[+b.dataset.p][1].slice(); draw(); });
  const dot = d.querySelector('.easeprev i'); let t0 = performance.now(), raf = 0;
  const anim = now => { if (!d.isConnected) return; const t = ((now - t0) % 1600) / 1200; dot.style.left = (Math.min(1, t) <= 1 ? bezierEase(Math.min(1, t), cur) * 100 : 100) + '%'; raf = requestAnimationFrame(anim); };
  raf = requestAnimationFrame(anim);
  const close = () => { cancelAnimationFrame(raf); d.remove(); };
  d.querySelector('[data-a=cancel]').onclick = close;
  d.querySelector('[data-a=ok]').onclick = () => { close(); easeApply(T, cur); };
  draw(); d.showModal(); return d;
}
function easeApply(T, curve) {
  timelineOp(() => { const x = ensureXf(T.cel); x.curve = curve.slice(); x.ease = 0; });
  refreshStage(); renderTimeline(); toast('Easing curve set — press ▶ to see the motion');
}
/* ---- walk cycle ---- */
/* pure: joints of a walking stick figure, 1 unit tall, feet at y = 0 when standing; i = frame, n = frames per cycle */
function walkPose(i, n) {
  const ph = (i / n) * Math.PI * 2, sw = 0.42, rad = a => a * Math.PI / 180;
  const bob = 0.025 * Math.cos(ph * 2); // lowest at the contacts (frame 0 and n/2), highest at passing
  const hip = [0, 0.5 + 0.015 - bob], neck = [0.03, 0.86 - bob], head = [0.04, 0.95 - bob];
  const leg = (a, k) => { const knee = [hip[0] + Math.sin(rad(a)) * 0.25, hip[1] - Math.cos(rad(a)) * 0.25], ka = a - k; return { knee, foot: [knee[0] + Math.sin(rad(ka)) * 0.25, knee[1] - Math.cos(rad(ka)) * 0.25] }; };
  const thighA = 28 * Math.sin(ph + Math.PI / 2), kneeA = s => Math.max(0, 40 * Math.sin(s)); // knee bends while the leg swings forward
  const L = leg(thighA, kneeA(ph)), R = leg(-thighA, kneeA(ph + Math.PI));
  const arm = a => { const el = [neck[0] + Math.sin(rad(a)) * 0.17, neck[1] - 0.02 - Math.cos(rad(a)) * 0.17]; return { elbow: el, hand: [el[0] + Math.sin(rad(a + 20)) * 0.16, el[1] - Math.cos(rad(a + 20)) * 0.16] }; };
  return { hip, neck, head, legL: L, legR: R, armL: arm(-thighA * 0.9), armR: arm(thighA * 0.9), stride: sw };
}
function walkGuide(n = 8, move = false) {
  const need = Math.max(state.frameCount, n);
  if (state.frameCount < need) { state.frameCount = need; }
  const l = createLayer('Walk guide (not exported)'); l.draft = true; l.opacity = 0.55; l.cels = new Map();
  const H = state.h * 0.6, baseY = state.h * 0.85, cx = state.w / 2, step = move ? state.w * 0.5 / n : 0;
  for (let f = 0; f < need; f++) {
    const c = makeCel(true), g = c.getContext('2d'), p = walkPose(f % n, n), ox = cx + (move ? (f - n / 2) * step : 0);
    const S = q => [ox + q[0] * H, baseY - q[1] * H];
    const seg = (pts, col) => { g.strokeStyle = col; g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(...S(q)) : g.moveTo(...S(q))); g.stroke(); };
    g.lineWidth = Math.max(2, H / 70); g.lineCap = g.lineJoin = 'round';
    seg([p.hip, p.legR.knee, p.legR.foot], '#7aa6e8'); seg([p.neck, p.armR.elbow, p.armR.hand], '#7aa6e8'); // far side
    seg([p.hip, p.neck], '#e86a4f'); seg([p.hip, p.legL.knee, p.legL.foot], '#e86a4f'); seg([p.neck, p.armL.elbow, p.armL.hand], '#e86a4f');
    g.fillStyle = '#e86a4f'; g.beginPath(); g.arc(...S(p.head), H * 0.07, 0, 7); g.fill();
    g.fillStyle = '#888'; g.fillRect(0, baseY, state.w, Math.max(1, H / 200));
    g.font = `${Math.max(12, H / 18)}px sans-serif`; g.fillText(['Contact', 'Down', 'Passing', 'Up'][Math.floor((f % n) / (n / 8)) % 4], 10, Math.max(16, H / 14));
    l.cels.set(f, c);
  }
  return l;
}
function walkDialog() {
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'walkDlg';
  d.innerHTML = `<form method="dialog"><h5>🚶 Walk cycle guide</h5><p class="muted small">A stick figure on each frame (Contact, Down, Passing, Up) on a guide layer that is never exported. Draw your character over it on a new layer.</p>
    <label class="select"><span>Frames per step cycle</span><select id="walkN"><option value="8" selected>8 (quick, cartoon)</option><option value="12">12 (smooth)</option><option value="16">16 (slow)</option></select></label>
    <label class="select"><span>Walk</span><select id="walkMove"><option value="0">In place (for loops and games)</option><option value="1">Across the page</option></select></label>
    <div class="dialog-actions"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="ok" class="primary">Add the guide</button></div></form>`;
  document.body.appendChild(d);
  d.querySelector('[data-a=cancel]').onclick = () => d.remove();
  d.querySelector('[data-a=ok]').onclick = () => { const n = +d.querySelector('#walkN').value, mv = d.querySelector('#walkMove').value === '1'; d.remove(); walkAdd(n, mv); };
  d.showModal(); return d;
}
function walkAdd(n, move) {
  timelineOp(() => {
    const l = walkGuide(n, move), i = state.layers.findIndex(x => x.id === state.activeId);
    state.layers.splice(i < 0 ? state.layers.length : i + 1, 0, l);
    const ink = createLayer('Character'); state.layers.splice(state.layers.indexOf(l) + 1, 0, ink); state.activeId = ink.id;
  });
  if (state.mode !== 'anim' && typeof setMode === 'function') setMode('anim', true);
  state.onion = Object.assign(state.onion || {}, { on: true });
  bindAll(state.frame); refreshAll(); toast('Walk guide added: draw your character on the "Character" layer, frame by frame. ▶ plays it.', 6000);
}
function installAnimEase() {
  Object.assign(CMD, { easeCurve: easeDialog, walkGuide: walkDialog });
  const A = MENUS.find(m => m[0] === 'Animation');
  if (A && !A[1].some(x => Array.isArray(x) && x[1] === 'easeCurve')) A[1].push('-', ['〰 Easing curve…', 'easeCurve'], ['🚶 Walk cycle guide…', 'walkGuide']);
}
