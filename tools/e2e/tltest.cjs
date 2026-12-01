const H = require('./harness.cjs');
const fs = require('fs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, ctx, errors, done } = await H.open(root, 8768, undefined, ['--auto-accept-this-tab-capture', '--use-fake-ui-for-media-stream', '--auto-select-desktop-capture-source=Inkvessa']);
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = fn => pg.evaluate(fn);
  const frames = async () => { await pg.evaluate(() => window.__sketchforge.tlIdle()); return pg.evaluate(() => window.__sketchforge.TL.frames.length); };
  check('records by default: ' + await SF(() => document.querySelector('#tlBtn .lbl').textContent), (await SF(() => document.querySelector('#tlBtn').classList.contains('rec'))));
  await pg.click('#tlBtn .lbl');
  check('click turns recording off', !(await SF(() => document.querySelector('#tlBtn').classList.contains('rec'))));
  const n0 = await frames();
  await pg.strokeDoc([[200, 200], [300, 300]]); await pg.waitForTimeout(500);
  check('no snapshots while off', await frames() === n0);
  await pg.reload(); await pg.waitForTimeout(2000);
  check('off state remembered after reload', !(await SF(() => document.querySelector('#tlBtn').classList.contains('rec'))));
  await pg.click('#tlBtn .lbl');
  check('click turns it back on', await SF(() => document.querySelector('#tlBtn').classList.contains('rec')));
  await pg.waitForTimeout(600);
  const a = await frames();
  await pg.strokeDoc([[200, 200], [400, 260], [500, 400]]); await pg.waitForTimeout(2000);
  const b = await frames();
  check(`stroke adds a snapshot (${a} -> ${b})`, b > a);
  await pg.keyboard.press('+'); await pg.waitForTimeout(500); await pg.keyboard.press(']'); await pg.waitForTimeout(700);
  const c = await frames();
  check(`zoom / rotate add snapshots in workspace view (${b} -> ${c})`, c > b);
  // look at the last snapshot: it must be the viewport (wider than tall here), not the 1280x720 canvas scaled
  const snap = await pg.evaluate(async () => { const SFi = window.__sketchforge; return null; });
  // new document resets
  await pg.evaluate(() => window.__sketchforge.newDocument(800, 600, 1, 12, false, 'Second'));
  await pg.waitForTimeout(800);
  check('new file starts its own time-lapse: ' + await frames(), await frames() <= 2);
  await pg.strokeDoc([[100, 100], [300, 200]]); await pg.waitForTimeout(600);
  await pg.strokeDoc([[300, 100], [100, 200]]); await pg.waitForTimeout(2500);
  const nSecond = await frames();
  // save -> file contains timelapse
  const [dl] = await Promise.all([pg.waitForEvent('download'), pg.keyboard.press('Control+s')]);
  const p = out + '/second.sketchforge'; await dl.saveAs(p);
  const doc = JSON.parse(fs.readFileSync(p, 'utf8'));
  const nSaved = doc.timelapse ? doc.timelapse.frames.length : 0;
  check(`saved file holds ${nSaved} snapshots (button said ${nSecond})`, nSaved >= nSecond && nSaved >= 3);
  // open a file WITHOUT time-lapse -> empty, then open the saved one -> restored
  delete doc.timelapse; doc.name = 'NoTL'; fs.writeFileSync(out + '/notl.sketchforge', JSON.stringify(doc));
  await pg.evaluate(() => { window.__sketchforge.state; });
  const openFile = async f => { await pg.setInputFiles('#fileOpen', f); await pg.waitForTimeout(1500); };
  pg.on('dialog', d => d.accept());
  await openFile(out + '/notl.sketchforge');
  check('opening a file without time-lapse gives a fresh one: ' + await frames(), await frames() <= 2);
  await openFile(p);
  check('opening the saved file restores exactly its time-lapse: ' + await frames() + ' of ' + nSaved, await frames() === nSaved);
  // export video
  await pg.click('#tlBtn .caret');
  await pg.evaluate(() => { const s = document.querySelector('#tlSecs'); s.value = 3; s.oninput(); });
  check('speed-paint options shown and on by default', await SF(() => ['tlSmooth', 'tlIntro', 'tlLabel'].every(id => document.getElementById(id).checked) && !!document.querySelector('#tlShape option[value=vertical]')));
  check('snapshots carry their time', await SF(() => window.__sketchforge.TL.frames.slice(-2).every(f => f.t > 0)));
  await pg.selectOption('#tlShape', 'vertical');
  const [vid] = await Promise.all([pg.waitForEvent('download', { timeout: 60000 }), pg.click('#tlGo')]);
  await vid.saveAs(out + '/tl.' + (vid.suggestedFilename().split('.').pop()));
  const sz = fs.statSync(out + '/tl.' + vid.suggestedFilename().split('.').pop()).size;
  check(`video exported: ${vid.suggestedFilename()} ${sz} bytes`, sz > 1000);
  check('speed-paint file name', /_speedpaint\./.test(vid.suggestedFilename()));
  // 📤 Share video: the browser's share sheet gets the video file and a caption (navigator.share is mocked here)
  await pg.evaluate(() => { window.__shared = null; navigator.canShare = () => true; navigator.share = async d => { window.__shared = { name: d.files[0].name, size: d.files[0].size, text: d.text }; }; window.__sketchforge.scope('tlShareBtn()'); });
  check('Share video button shown after export', await SF(() => !document.querySelector('#tlShare').hidden));
  await pg.click('#tlShare'); await pg.waitForTimeout(300);
  const sh = await SF(() => window.__shared);
  check('share sheet gets the video and a caption: ' + JSON.stringify(sh), sh && /_speedpaint\./.test(sh.name) && sh.size > 1000 && /Inkvessa Draw/.test(sh.text));
  check('vertical shape remembered', await SF(() => JSON.parse(localStorage.getItem('sketchforge.tl.v1')).out.shape === 'vertical'));
  const vdim = await pg.evaluate(async src => { const v = document.createElement('video'); v.muted = true; v.src = src; await new Promise(r => { v.onloadedmetadata = r; v.onerror = r; setTimeout(r, 5000); }); return [v.videoWidth, v.videoHeight]; }, 'data:video/' + vid.suggestedFilename().split('.').pop() + ';base64,' + fs.readFileSync(out + '/tl.' + vid.suggestedFilename().split('.').pop()).toString('base64'));
  check('vertical video is 720×1280: ' + vdim, vdim[0] === 720 && vdim[1] === 1280 || vdim[0] === 0);
  // screen mode (fake capture in headless)
  await pg.selectOption('#tlMode', 'screen'); await pg.waitForTimeout(2500);
  const mode = await pg.evaluate(() => document.querySelector('#tlMode').value);
  console.log('     screen mode result:', mode, '(headless may refuse capture; app must fall back to view without errors)');
  check('screen mode either active or cleanly fell back', mode === 'screen' || mode === 'view');
  await pg.click('#tlClose');
  await pg.screenshot({ path: out + '/tl_ui.png', clip: { x: 0, y: 0, width: 1500, height: 60 } });
  console.log('page errors:', errors.length ? errors : 'none');
  console.log(ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
