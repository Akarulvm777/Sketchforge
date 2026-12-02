/* ---------- History panel (3.13, Window › 🕘 History, Ctrl+Shift+H) ----------
   A small floating window (like the reference window) listing the undo steps of the current file, oldest at the top:
   "Start", then each step with its name (the menu command used just before it, else the tool: "G-pen", "Fill"…) and
   time; the steps that were undone stay below in grey. Tapping a row undoes / redoes until that step is the last
   one done (histJumpPlan, pure). Names are given in pushHistory (wrapped): entry.label / entry.at. */
const HIST = { cmd: null, cmdAt: 0 };
/* pure: how many undo (< 0) or redo (> 0) steps take the history from `done` steps to `target` steps */
const histJumpPlan = (done, target, redoCount) => clamp(target, 0, done + redoCount) - done;
function histCmdName(id) {
  for (const m of MENUS) for (const it of m[1]) if (Array.isArray(it) && it[1] === id) return String(it[0]).replace(/…$/, '');
  return id;
}
function histLabel() {
  if (HIST.cmd && performance.now() - HIST.cmdAt < 1500) return histCmdName(HIST.cmd);
  const d = TOOLDEF[state.tool];
  return d ? d.name : 'Change';
}
function histEl() {
  let w = $('#histWin'); if (w) return w;
  w = document.createElement('div'); w.id = 'histWin'; w.className = 'refwin histwin'; w.hidden = true;
  w.innerHTML = `<div class="refhead"><b>🕘 History</b><span style="flex:1"></span><button type="button" data-a="close" title="Close">✕</button></div>
    <div class="histlist"></div><p class="muted small histhint">Tap a step to go back to it. Undone steps stay in grey until you draw again.</p>`;
  document.body.appendChild(w);
  const box = prefs.json('histwin.v1', null);
  if (box) Object.assign(w.style, { left: clamp(box.x, 0, innerWidth - 120) + 'px', top: clamp(box.y, 0, innerHeight - 80) + 'px' });
  w.querySelector('[data-a=close]').onclick = () => histShow(false);
  const head = w.querySelector('.refhead');
  head.onpointerdown = e => { if (e.target.closest('button')) return; const r = w.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top; head.setPointerCapture(e.pointerId);
    head.onpointermove = ev => { w.style.left = clamp(ev.clientX - ox, 0, innerWidth - 80) + 'px'; w.style.top = clamp(ev.clientY - oy, 0, innerHeight - 40) + 'px'; };
    head.onpointerup = () => { head.onpointermove = null; const r2 = w.getBoundingClientRect(); prefs.setJson('histwin.v1', { x: Math.round(r2.left), y: Math.round(r2.top) }); }; };
  w.querySelector('.histlist').onclick = e => { const row = e.target.closest('[data-i]'); if (row) histJump(+row.dataset.i); };
  return w;
}
function histRender() {
  const w = $('#histWin'); if (!w || w.hidden) return;
  const U = history.undo, R = history.redo, t = d => d ? new Date(d).toTimeString().slice(0, 5) : '';
  const row = (i, label, at, cls) => `<button type="button" class="histrow ${cls}" data-i="${i}"><span>${escHtml(label)}</span><small>${t(at)}</small></button>`;
  let h = row(0, 'Start', 0, U.length === 0 ? 'cur' : '');
  U.forEach((e, i) => { h += row(i + 1, e.label || 'Change', e.at, i === U.length - 1 ? 'cur' : ''); });
  for (let i = R.length - 1, n = U.length + 1; i >= 0; i--, n++) h += row(n, R[i].label || 'Change', R[i].at, 'undone');
  const list = w.querySelector('.histlist'); list.innerHTML = h;
  const cur = list.querySelector('.cur'); if (cur) cur.scrollIntoView({ block: 'nearest' });
}
function histJump(target) {
  if (busy() || exporting) return;
  let n = histJumpPlan(history.undo.length, target, history.redo.length);
  while (n < 0) { undo(); n++; }
  while (n > 0) { redo(); n--; }
  histRender();
}
function histShow(on) {
  const w = histEl(); w.hidden = on === undefined ? !w.hidden : !on;
  histRender();
}
function installHistoryPanel() {
  // remember the last menu command, to name the step it makes
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-cmd]'); if (b) { HIST.cmd = b.dataset.cmd; HIST.cmdAt = performance.now(); } }, true);
  const p0 = pushHistory; pushHistory = function (entry) {
    if (entry && !entry.label) { entry.label = histLabel(); entry.at = Date.now(); }
    const out = p0.apply(this, arguments); histRender(); return out;
  };
  for (const name of ['undo', 'redo']) {
    const f0 = name === 'undo' ? undo : redo;
    const f = function () { const out = f0.apply(this, arguments); histRender(); return out; };
    if (name === 'undo') undo = f; else redo = f;
  }
  CMD.undo = undo; CMD.redo = redo; // the command table kept the old functions
  hookAfter('refreshAll', histRender, 40); // another file / tab: its own steps
  CMD.historyPanel = () => histShow();
  const W = MENUS.find(m => m[0] === 'Window');
  if (W && !W[1].some(x => Array.isArray(x) && x[1] === 'historyPanel')) W[1].push(['🕘 History', 'historyPanel', 'Ctrl+Shift+H']);
  document.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && e.key.toLowerCase() === 'h' && !/INPUT|TEXTAREA|SELECT/.test((e.target.tagName || '')) && !e.target.isContentEditable) { e.preventDefault(); histShow(); }
  });
}
