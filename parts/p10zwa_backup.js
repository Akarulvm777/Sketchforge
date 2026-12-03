/* ---------- Auto cloud backup (3.15, ☁ Account) ----------
   When signed in, the drawing you are working on is copied to your cloud by itself, at most every 10 minutes and only
   when it changed since its last copy, after 10 s without touching the screen (never during a stroke). It goes next to
   your cloud files as "Backup – <name>" (cloud bucket docs/<uid>/, same as File › Save to cloud, with a preview), so
   ☁ Account › My cloud files can open it on any device. backupDue (pure) decides. ☁ Account › Auto backup on / off
   (prefs cloudbackup.v1, on by default); the menu shows the last backup time. */
const BACKUP = { every: 10 * 60e3, quiet: 10e3, last: {}, changed: {}, busy: false, at: 0 };
/* pure: should the current drawing be backed up now? */
function backupDue(o) {
  return !!(o.on && o.signedIn && !o.busy && o.changedAt && o.changedAt > (o.lastAt || 0) && o.now - (o.lastAt || 0) >= o.every && o.quietFor >= o.quiet);
}
const backupOn = () => prefs.get('cloudbackup.v1', '1') !== '0';
const backupDocId = () => (typeof DOCS !== 'undefined' && DOCS.cur ? (DOCS.cur.id || (DOCS.cur.id = 'd' + Math.random().toString(36).slice(2))) : 'one');
async function backupNow(force) {
  if (BACKUP.busy || typeof SB !== 'function' || !SB().ready || !SB().user()) return false;
  const id = backupDocId(), name = 'Backup – ' + (state.name || 'Untitled');
  BACKUP.busy = true;
  try {
    const doc = await buildDocObject(), blob = new Blob([JSON.stringify(doc)], { type: 'application/json' });
    if (blob.size > 50 * 1024 * 1024) return false; // too big for the cloud: the device keeps it (session + auto-save)
    await SB().upload('docs', docKey(name), blob, 'application/json');
    try {
      const c = compositeFrame(state.frame, { scale: Math.min(1, 320 / Math.max(state.w, state.h)) });
      await SB().upload('docs', docKey(name).replace(/\.sketchforge$/, '.png'), await canvasToBlob(c), 'image/png');
    } catch (e) { /* the preview is optional */ }
    BACKUP.last[id] = Date.now(); BACKUP.at = Date.now();
    if (force) toast(`"${state.name}" backed up to your cloud ✓`);
    return true;
  } catch (e) { if (force) toast('Backup failed: ' + e.message, 5000); return false; }
  finally { BACKUP.busy = false; }
}
function backupTick() {
  const id = backupDocId();
  if (backupDue({ on: backupOn(), signedIn: typeof SB === 'function' && SB().ready && !!SB().user(), busy: BACKUP.busy || !!stroke || !!active || exporting,
    changedAt: BACKUP.changed[id], lastAt: BACKUP.last[id], now: Date.now(), every: BACKUP.every, quietFor: performance.now() - (lastInputAt || 0), quiet: BACKUP.quiet })) backupNow(false);
}
function installBackup() {
  hookAfter('markDirty', () => { BACKUP.changed[backupDocId()] = Date.now(); });
  setInterval(backupTick, 30e3);
  CMD.backupToggle = () => { prefs.set('cloudbackup.v1', backupOn() ? '0' : '1'); buildMenus(); toast('Auto cloud backup ' + (backupOn() ? 'on: your drawing is copied to your cloud every 10 minutes while you work' : 'off')); };
  CMD.backupNow = () => { if (typeof needLogin === 'function' && !needLogin(() => backupNow(true))) return; backupNow(true); };
  const A = MENUS.find(m => m[0] === '☁ Account');
  if (A && !A[1].some(x => Array.isArray(x) && x[1] === 'backupToggle')) {
    const i = A[1].findIndex(x => Array.isArray(x) && x[1] === 'cloudOpen');
    A[1].splice(i < 0 ? A[1].length : i + 1, 0, ['Auto backup to the cloud (on / off)', 'backupToggle'], ['Back up this drawing now', 'backupNow']);
  }
}
