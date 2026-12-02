// History panel (3.13): Window › History / Ctrl+Shift+H; each step is listed with its name (tool or menu command);
// tapping an older step undoes back to it, tapping a grey (undone) step redoes forward; Ctrl+Z keeps the list in step.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8916, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  await SF(() => { const S = window.__sketchforge; S.newDocument(600, 400, 1, 12, false, 'Hist'); S.selectTool('pen'); });
  for (const y of [80, 160, 240]) { await pg.strokeDoc([[100, y], [400, y]]); await pg.waitForTimeout(120); }
  check('Window menu entry', await SF(() => window.__sketchforge.MENUS.find(m => m[0] === 'Window')[1].some(x => Array.isArray(x) && x[1] === 'historyPanel')));
  await pg.keyboard.press('Control+Shift+H'); await pg.waitForTimeout(150);
  const rows = () => SF(() => [...document.querySelectorAll('#histWin .histrow')].map(r => (r.classList.contains('cur') ? '*' : r.classList.contains('undone') ? '-' : '') + r.querySelector('span').textContent));
  let r = await rows(); console.log('     ' + r.join(' | '));
  check('Ctrl+Shift+H opens it: Start + 3 pen steps, the last is current', !(await SF(() => document.querySelector('#histWin').hidden)) && r.length === 4 && r[0] === 'Start' && r[3] === '*G-pen');
  const ink = y => SF(y => { const l = window.__sketchforge.activeLayer(); return l.ctx ? l.ctx.getImageData(250, y, 1, 1).data[3] : 0; }, y);
  await pg.click('#histWin .histrow[data-i="1"]'); await pg.waitForTimeout(200);
  r = await rows();
  check('tap step 1: back to one stroke, two steps grey: ' + r.join('|'), r[1] === '*G-pen' && r[2] === '-G-pen' && r[3] === '-G-pen' && await ink(80) > 0 && await ink(160) === 0);
  await pg.click('#histWin .histrow[data-i="3"]'); await pg.waitForTimeout(200);
  check('tap the last grey step: all redone', (await rows())[3] === '*G-pen' && await ink(240) > 0);
  await pg.keyboard.press('Control+z'); await pg.waitForTimeout(150);
  check('Ctrl+Z updates the list', (await rows())[2] === '*G-pen');
  await SF(() => { document.querySelector('#histWin').hidden = true; const b = document.createElement('button'); b.dataset.cmd = 'layerAdd'; document.body.appendChild(b); });
  await SF(() => { const b = document.querySelector('button[data-cmd=layerAdd]'); b.click(); b.remove(); window.__sketchforge.CMD.historyPanel(); });
  await pg.waitForTimeout(150);
  const last = (await rows()).slice(-1)[0];
  check('a step made from a menu command is named after it: ' + last, !/G-pen/.test(last) && last !== 'Change');
  await pg.screenshot({ path: out + '/histpanel.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
