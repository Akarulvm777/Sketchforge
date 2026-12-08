/* ---------- Symmetry line you can move + auto-hide (3.18) ----------
   The symmetry axis (ruler.sym, p10r_pro) gets two handles on the canvas: the round one in the middle
   moves the line anywhere (it snaps to the page centre), the diamond at the end turns it (Shift = 15° steps).
   The line hides itself when you are not using it: it shows while you adjust it, while the Symmetry
   popup or the Symmetry ruler tool is open, when the mouse comes near it, and for a few seconds after
   symmetry is turned on; then it fades out. "Always show the line" (prefs sym.show.v1 = on) keeps the old look. */
const SYMV = { until: 0, drag: null, always: false, hover: false, raf: 0 };
const SYMV_FADE = 450, SYMV_HOLD = 2500, SYMV_ROT = 70;

/* pure: axis info and builders */
function symAxisInfo(a) { return { cx: (a.x0 + a.x1) / 2, cy: (a.y0 + a.y1) / 2, th: Math.atan2(a.y1 - a.y0, a.x1 - a.x0) }; }
function symAxisFrom(cx, cy, th, len = 400) { const c = Math.cos(th) * len, s = Math.sin(th) * len; return { x0: cx - c, y0: cy - s, x1: cx + c, y1: cy + s }; }
function symSnapAngle(th, step) { return Math.round(th / step) * step; }
/* pure: guide opacity — 1 until `until`, then a linear fade over `fade` ms */
function symFadeAlpha(now, until, fade) { return now <= until ? 1 : Math.max(0, 1 - (now - until) / fade); }
/* pure: snap a centre to the page centre lines when closer than `tol` (document px) */
function symSnapCentre(x, y, w, h, tol) { return { x: Math.abs(x - w / 2) <= tol ? w / 2 : x, y: Math.abs(y - h / 2) <= tol ? h / 2 : y }; }
/* pure: screen distance from point (X, Y) to the infinite line through p in direction (ux, uy) (unit) */
function symLineDist(X, Y, p, ux, uy) { return Math.abs((X - p[0]) * uy - (Y - p[1]) * ux); }

/* screen positions of the handles */
function symHandles() {
  const a = ruler.sym; if (!a) return null;
  const i = symAxisInfo(a), c = docToScreen(i.cx, i.cy), e = docToScreen(i.cx + Math.cos(i.th), i.cy + Math.sin(i.th));
  let ux = e[0] - c[0], uy = e[1] - c[1]; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l;
  return { c, r: [c[0] + ux * SYMV_ROT, c[1] + uy * SYMV_ROT], ux, uy, info: i };
}
function symAlpha() {
  if (!symOn() || !ruler.show) return 0;
  if (SYMV.always || SYMV.drag || SYMV.hover) return 1;
  const pop = $('#symPop'); if ((pop && !pop.hidden) || state.tool === 'rl_sym') return 1;
  if (stroke) return 0; // keep the view clean while drawing
  return symFadeAlpha(performance.now(), SYMV.until, SYMV_FADE);
}
/* show the line for `ms` then let it fade */
function symReveal(ms = SYMV_HOLD) {
  SYMV.until = Math.max(SYMV.until, performance.now() + ms);
  symAnimate();
}
function symAnimate() {
  if (SYMV.raf) return;
  const tick = () => {
    SYMV.raf = 0; drawOverlay();
    const now = performance.now();
    if (now < SYMV.until + SYMV_FADE + 30) SYMV.raf = requestAnimationFrame(tick);
  };
  SYMV.raf = requestAnimationFrame(tick);
}
function symDrawGuide(g, S) {
  const al = symAlpha(); if (al <= 0) return;
  const r = ruler.sym, i = symAxisInfo(r), h = symHandles();
  g.save(); g.globalAlpha = al; g.lineWidth = 1.3; g.strokeStyle = '#ff5fd2'; g.setLineDash([8, 5]);
  const axis = t => { const a = S(i.cx - Math.cos(t) * 20000, i.cy - Math.sin(t) * 20000), b = S(i.cx + Math.cos(t) * 20000, i.cy + Math.sin(t) * 20000); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const m = ruler.symMode, n = Math.max(2, ruler.symCount | 0);
  if (m === 'quad') { axis(i.th); axis(i.th + Math.PI / 2); }
  else if (m === 'rot' || m === 'kaleido') { for (let k = 0; k < n; k++) axis(i.th + k * Math.PI / n); }
  else axis(i.th);
  g.setLineDash([]);
  // handles: centre = move (round), end = turn (diamond)
  const act = SYMV.drag ? SYMV.drag.k : '';
  g.strokeStyle = '#fff'; g.lineWidth = 1.5;
  g.beginPath(); g.moveTo(h.c[0], h.c[1]); g.lineTo(h.r[0], h.r[1]); g.strokeStyle = 'rgba(255,95,210,.8)'; g.stroke();
  g.fillStyle = act === 'move' ? '#fff' : '#ff5fd2'; g.strokeStyle = '#fff';
  g.beginPath(); g.arc(h.c[0], h.c[1], 7, 0, 7); g.fill(); g.stroke();
  g.fillStyle = act === 'rot' ? '#fff' : '#ff5fd2';
  g.beginPath(); g.moveTo(h.r[0], h.r[1] - 7); g.lineTo(h.r[0] + 7, h.r[1]); g.lineTo(h.r[0], h.r[1] + 7); g.lineTo(h.r[0] - 7, h.r[1]); g.closePath(); g.fill(); g.stroke();
  g.restore();
}
function symHit(X, Y) {
  const h = symHandles(); if (!h) return null;
  const R = matchMedia('(pointer: coarse)').matches ? 22 : 12;
  if (Math.hypot(h.r[0] - X, h.r[1] - Y) <= R) return 'rot';
  if (Math.hypot(h.c[0] - X, h.c[1] - Y) <= R) return 'move';
  return null;
}
function symDown(e) {
  if (!e.isPrimary || e.button > 0 || symAlpha() < 0.3 || (typeof SELX !== 'undefined' && SELX.on)) return;
  const r = vpRect(), k = symHit(e.clientX - r.left, e.clientY - r.top); if (!k) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const d = toDoc(e), i = symAxisInfo(ruler.sym);
  SYMV.drag = { k, id: e.pointerId, ox: d.x - i.cx, oy: d.y - i.cy, len: Math.hypot(ruler.sym.x1 - ruler.sym.x0, ruler.sym.y1 - ruler.sym.y0) / 2 || 400 };
  drawOverlay();
}
function symMove(e) {
  const D = SYMV.drag;
  if (!D) { // hover near the line (mouse) = show it
    if (e.pointerType !== 'mouse' || e.buttons || !symOn() || stroke) return;
    const h = symHandles(); if (!h) return;
    const r = vpRect(), X = e.clientX - r.left, Y = e.clientY - r.top;
    if (X < 0 || Y < 0 || X > r.width || Y > r.height) { if (SYMV.hover) { SYMV.hover = false; symReveal(600); } return; }
    const near = symLineDist(X, Y, h.c, h.ux, h.uy) < 14 || Math.hypot(h.r[0] - X, h.r[1] - Y) < 18;
    if (near !== SYMV.hover) { SYMV.hover = near; if (!near) symReveal(800); else drawOverlay(); }
    return;
  }
  if (e.pointerId !== D.id) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const d = toDoc(e), i = symAxisInfo(ruler.sym);
  if (D.k === 'move') {
    const z = Math.hypot(vmat().a, vmat().b) || 1, c = symSnapCentre(d.x - D.ox, d.y - D.oy, state.w, state.h, 8 / z);
    ruler.sym = symAxisFrom(c.x, c.y, i.th, D.len);
  } else {
    let th = Math.atan2(d.y - i.cy, d.x - i.cx);
    th = e.shiftKey ? symSnapAngle(th, Math.PI / 12) : (Math.abs(th - symSnapAngle(th, Math.PI / 4)) < 0.035 ? symSnapAngle(th, Math.PI / 4) : th);
    ruler.sym = symAxisFrom(i.cx, i.cy, th, D.len);
  }
  drawOverlay();
}
function symUp(e) {
  const D = SYMV.drag; if (!D || e.pointerId !== D.id) return;
  e.preventDefault(); e.stopImmediatePropagation();
  SYMV.drag = null; symReveal(1500);
}
function symAlways(on) { SYMV.always = !!on; prefs.set('sym.show.v1', on ? 'on' : 'off'); drawOverlay(); }
function installSymMove() {
  SYMV.always = prefs.get('sym.show.v1', 'off') === 'on';
  // the old guide is drawn by us (handles + fade); p10r's drawRulers sees no axis
  const dr0 = drawRulers; drawRulers = function (g, S) {
    const s = ruler.sym; if (s) ruler.sym = null;
    try { dr0(g, S); } finally { ruler.sym = s; }
    if (s && ruler.show) symDrawGuide(g, S);
  };
  // show it for a moment whenever symmetry changes (turned on, mode, axis buttons)
  const sc0 = symChanged; symChanged = function () { if (symOn()) symReveal(); return sc0.apply(this, arguments); };
  const fp0 = symFillPop; symFillPop = function () {
    fp0.apply(this, arguments);
    const p = $('#symPop'); if (!p || p.hidden) return;
    const note = p.querySelector('p.muted'); if (note) note.textContent = 'Drag the round dot on the line to move it anywhere, the diamond to turn it. The line hides when you are not using it.';
    const row = document.createElement('label'); row.className = 'check';
    row.innerHTML = `<input type="checkbox" id="symAlways" ${SYMV.always ? 'checked' : ''}> Always show the line`;
    p.appendChild(row);
    row.querySelector('input').onchange = ev => symAlways(ev.target.checked);
    symReveal(); // the popup is open: the line shows with its handles
  };
  viewport.addEventListener('pointerdown', symDown, true);
  addEventListener('pointermove', symMove, true);
  addEventListener('pointerup', symUp, true); addEventListener('pointercancel', symUp, true);
  // closing the popup or leaving the ruler tool: fade out from now
  document.addEventListener('pointerdown', e => { const p = $('#symPop'); if (symOn() && p && !p.hidden && !p.contains(e.target)) symReveal(900); }, true);
  let lastTool = state.tool;
  hookAfter('refreshProps', () => { if (symOn() && (state.tool === 'rl_sym' || lastTool === 'rl_sym')) symReveal(900); lastTool = state.tool; });
}
