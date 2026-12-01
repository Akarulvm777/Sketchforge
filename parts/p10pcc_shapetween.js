/* ---------- Shape tween: automatic in-between drawings (3.12, Animation › Shape tween) ----------
   Draw a keyframe, draw another one some frames later; Shape tween fills every frame between them.
   On a vector layer (p10wbd) the lines themselves change shape: line i of the first drawing becomes line i of the
   second (drawing order), each resampled to the same number of points along its length (stwResample), turned to run
   the same way (open lines: the closer pairing of ends; closed loops: same turning direction, start at the nearest
   point: stwAlign), then mixed point by point with pressure, colour and size (stwLerpLine). A line with no partner
   shrinks to (or grows from) its own centre. On a normal layer the two drawings fade into each other (dissolve).
   The in-betweens are real keyframes, editable afterwards, marked cel._stw (saved: cels[].stw); running it again
   from the first drawing replaces the old in-betweens. Moves / turns of the keyframes (_xf) are mixed too.
   One undo step (timelineOp). */
const STW = { ease: 0 };
/* pure: points [x, y, pressure] resampled to M points evenly spaced along the line */
function stwResample(pts, M) {
  if (!pts.length) return [];
  if (pts.length === 1 || M < 2) return Array.from({ length: Math.max(1, M) }, () => pts[0].slice());
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1], out = [];
  let j = 1;
  for (let i = 0; i < M; i++) {
    const d = L * i / (M - 1);
    while (j < pts.length - 1 && cum[j] < d) j++;
    const a = pts[j - 1], b = pts[j], seg = cum[j] - cum[j - 1], k = seg > 0 ? clamp((d - cum[j - 1]) / seg, 0, 1) : 0;
    out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, (a[2] ?? 0.5) + ((b[2] ?? 0.5) - (a[2] ?? 0.5)) * k]);
  }
  return out;
}
const stwCentre = pts => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; };
const stwLen = pts => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
/* pure: a closed loop = its ends meet (within 8 % of its length, at least 4 px) */
const stwClosed = pts => pts.length > 3 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < Math.max(4, stwLen(pts) * 0.08);
const stwArea = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
/* pure: b (resampled like a) turned to run the same way as a. Ends / start points are compared around each line's
   own centre (a drawing that moved across the page must not pair its left side with the other's right side). */
function stwAlign(a, b) {
  const ca = stwCentre(a), cb = stwCentre(b), n = b.length;
  const d = (p, q) => Math.hypot((p[0] - ca[0]) - (q[0] - cb[0]), (p[1] - ca[1]) - (q[1] - cb[1]));
  if (stwClosed(a) && stwClosed(b) && n > 3) {
    let ring = b.slice(0, n - 1);
    if (Math.sign(stwArea(ring)) !== Math.sign(stwArea(a.slice(0, a.length - 1)))) ring = ring.reverse();
    const ang = (p, c) => Math.atan2(p[1] - c[1], p[0] - c[0]), a0 = ang(a[0], ca);
    let best = 0, bd = Infinity;
    ring.forEach((p, i) => { const v = Math.abs(Math.atan2(Math.sin(ang(p, cb) - a0), Math.cos(ang(p, cb) - a0))); if (v < bd) { bd = v; best = i; } });
    ring = ring.slice(best).concat(ring.slice(0, best));
    return ring.concat([ring[0].slice()]);
  }
  const same = d(a[0], b[0]) + d(a[a.length - 1], b[n - 1]), rev = d(a[0], b[n - 1]) + d(a[a.length - 1], b[0]);
  return rev < same ? b.slice().reverse() : b;
}
const stwMixHex = (a, b, t) => { const A = hexToRgb(a || '#000000'), B = hexToRgb(b || '#000000'); return rgbToHex(...A.map((v, i) => Math.round(v + (B[i] - v) * t))); };
/* pure: line a → line b at t (0…1); a or b may be null (the line shrinks to / grows from its centre) */
function stwLerpLine(a, b, t) {
  if (!a || !b) {
    const L = a || b, k = a ? 1 - t : t, c = stwCentre(L.pts);
    return { s: { ...L.s, size: (L.s.size || 6) * Math.max(0.05, k) }, color: L.color, pts: L.pts.map(p => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k, p[2]]) };
  }
  const M = clamp(Math.round(Math.max(stwLen(a.pts), stwLen(b.pts)) / 4), 8, 400);
  const A = stwResample(a.pts, M), B = stwAlign(A, stwResample(b.pts, M));
  return {
    s: { ...a.s, size: (a.s.size || 6) + ((b.s.size || 6) - (a.s.size || 6)) * t, opacity: (a.s.opacity ?? 1) + ((b.s.opacity ?? 1) - (a.s.opacity ?? 1)) * t },
    color: t < 1 ? stwMixHex(a.color, b.color, t) : b.color,
    pts: A.map((p, i) => [p[0] + (B[i][0] - p[0]) * t, p[1] + (B[i][1] - p[1]) * t, p[2] + (B[i][2] - p[2]) * t])
  };
}
/* pure: the n − 1 drawings between lines A and lines B (n = frame distance), with ease (−100…100, as tweens) */
function stwFrames(A, B, n, ease = 0) {
  const out = [], m = Math.max(A.length, B.length);
  for (let f = 1; f < n; f++) {
    const t = easeT(f / n, ease), lines = [];
    for (let i = 0; i < m; i++) lines.push(stwLerpLine(A[i] || null, B[i] || null, t));
    out.push(lines);
  }
  return out;
}
/* the keyframe a shape tween goes to: the next one that is not an in-between made by an earlier shape tween */
function stwTarget(l, k) { let n = nextKey(l, k); while (n != null && l.cels.get(n)._stw) n = nextKey(l, n); return n; }
function stwXf(a, b, t) {
  if (!a && !b) return null;
  const A = { ...IDENT, ...(a || {}) }, B = { ...IDENT, ...(b || {}) }, o = { ...A, tween: false, ease: 0 };
  for (const k of ['x', 'y', 'rot', 'sx', 'sy', 'alpha']) o[k] = A[k] + (B[k] - A[k]) * t;
  return o;
}
function shapeTweenRun(ease = STW.ease) {
  const l = activeLayer(); if (!l) return false;
  const k = keyAt(l, state.frame);
  if (k == null) { toast('Go to a drawing first (a keyframe)'); return false; }
  const n = stwTarget(l, k);
  if (n == null) { toast('Draw a second drawing some frames later, then come back to the first one'); return false; }
  if (n - k < 2) { toast('The two drawings are next to each other: leave empty frames between them'); return false; }
  const ca = l.cels.get(k), cb = l.cels.get(n), vec = isVecLayer(l) && vecOf(ca).length && vecOf(cb).length;
  return timelineOp(() => {
    for (const f of Array.from(l.cels.keys())) if (f > k && f < n) l.cels.delete(f);
    const lines = vec ? stwFrames(vecOf(ca), vecOf(cb), n - k, ease) : null;
    for (let f = k + 1; f < n; f++) {
      const t = easeT((f - k) / (n - k), ease), c = makeCel(true);
      if (vec) { c._vec = lines[f - k - 1]; vecRender(c); }
      else { const g = c.getContext('2d'); g.globalAlpha = 1 - t; g.drawImage(ca, 0, 0); g.globalAlpha = t; g.drawImage(cb, 0, 0); g.globalAlpha = 1; c._ink = true; }
      const xf = stwXf(ca._xf, cb._xf, t); if (xf) c._xf = xf;
      c._stw = 1; c._sv = 1;
      l.cels.set(f, c);
    }
    toast(`${n - k - 1} in-between drawings made (${vec ? 'shapes change' : 'the drawings fade into each other: use a vector layer to change shapes'})`);
  });
}
function shapeTweenDialog() {
  const l = activeLayer(), k = l ? keyAt(l, state.frame) : null, n = k != null ? stwTarget(l, k) : null;
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'stwDlg';
  const vec = l && isVecLayer(l);
  d.innerHTML = `<form method="dialog"><h5>✨ Shape tween (automatic in-betweens)</h5>
    <p class="muted small">${n != null ? `From the drawing on frame ${k + 1} to the drawing on frame ${n + 1}: ${Math.max(0, n - k - 1)} in-between drawings will be made.` : 'Go to a drawing, and make sure there is another drawing some frames later.'}</p>
    <p class="muted small">${vec ? 'Vector layer: the lines change shape. Line 1 becomes line 1, line 2 becomes line 2… so draw the lines of both drawings in the same order.' : 'Normal layer: the two drawings fade into each other. For a real change of shape (a ball that squashes), draw both on a vector layer (Layer › New vector layer).'}</p>
    <label style="grid-template-columns:96px 1fr"><span>Speed</span><select id="stwEase">
      <option value="0">Even</option><option value="-60">Slow start (ease in)</option><option value="60">Slow end (ease out)</option></select></label>
    <div class="dialog-actions"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="ok" class="primary"${n == null ? ' disabled' : ''}>Make in-betweens</button></div></form>`;
  document.body.appendChild(d);
  d.querySelector('#stwEase').value = String(STW.ease);
  d.querySelector('[data-a=cancel]').onclick = () => d.remove();
  d.querySelector('[data-a=ok]').onclick = () => { STW.ease = +d.querySelector('#stwEase').value; d.remove(); shapeTweenRun(STW.ease); };
  d.showModal();
}
function installShapeTween() {
  CMD.shapeTween = shapeTweenDialog;
  const A = MENUS.find(m => m[0] === 'Animation');
  if (A && !A[1].some(x => Array.isArray(x) && x[1] === 'shapeTween')) {
    const i = A[1].findIndex(x => Array.isArray(x) && x[1] === 'removeTween');
    A[1].splice(i < 0 ? A[1].length : i + 1, 0, ['✨ Shape tween (automatic in-betweens)…', 'shapeTween']);
  }
}
