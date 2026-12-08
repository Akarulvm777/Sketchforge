// 3.20: gap closing preview, auto-flat → recolour an area, separate part bends at a joint, stabiliser remembered
// per brush, trace image.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8940, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  const lines = () => SF(() => { const S = window.__sketchforge; S.newDocument(600, 400, 12, 1, false, 'T320'); S.CMD.layerAdd();
    const g = S.activeLayer().cels.get(0).getContext('2d'); g.strokeStyle = '#000'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(50, 50); g.lineTo(150, 50); g.moveTo(156, 50); g.lineTo(250, 50); g.lineTo(250, 250); g.lineTo(50, 250); g.lineTo(50, 48); g.stroke(); // box with a 6 px gap at the top
    g.strokeRect(330, 50, 200, 200); g.beginPath(); g.moveTo(430, 50); g.lineTo(430, 250); g.stroke(); // two closed boxes
    S.scope('refreshStage()'); });
  await lines();
  // 1. gap preview
  await SF(() => { const S = window.__sketchforge; S.scope("selectGroup('fill'); selectTool('fill'); state.fillGap = 8; GAPV.on = true; GAPV.key = ''"); });
  const gp = await SF(() => { const S = window.__sketchforge, c = S.scope('gapCompute()'); if (!c) return null; const g = c.getContext('2d'); return [g.getImageData(152, 50, 1, 1).data[3], g.getImageData(100, 150, 1, 1).data[3]]; });
  check('gap preview marks the gap in the line, not the inside: ' + gp, gp && gp[0] > 0 && gp[1] === 0);
  check('fill tool shows "Show closing lines"', await SF(() => /Show closing lines/.test(document.querySelector('#propBody').textContent)));
  // 2. auto-flat → straight into recolouring one area
  await SF(() => window.__sketchforge.CMD.autoFlat());
  await pg.waitForFunction(() => window.__sketchforge.state.layers.some(l => l.name === 'Flats'), null, { timeout: 8000 });
  const fl = await SF(() => { const S = window.__sketchforge, l = S.state.layers.find(l => l.name === 'Flats'); return { flats: !!l.flats, tool: S.state.tool, active: S.activeLayer().name }; });
  check('auto-flat makes a Flats layer and picks Recolour part: ' + JSON.stringify(fl), fl.flats && fl.tool === 'fillpart' && fl.active === 'Flats');
  const flpx = (x, y) => SF(([x, y]) => [...window.__sketchforge.state.layers.find(l => l.name === 'Flats').cels.get(0).getContext('2d').getImageData(x, y, 1, 1).data], [x, y]);
  const before = await flpx(480, 150);
  await SF(() => window.__sketchforge.scope("setColor('#ff0000'); RECOL.shade = false"));
  const c1 = await pg.d2c(380, 150); await pg.mouse.click(c1[0], c1[1]);
  const a = await flpx(380, 150), b = await flpx(480, 150);
  check('a click recolours only that area of the flats: ' + a + ' / ' + b, a[0] === 255 && a[1] === 0 && b.join() === before.join());
  // 3. separate part bends at a joint
  await SF(() => { const S = window.__sketchforge; S.newDocument(600, 400, 12, 1, false, 'Arm'); S.CMD.layerAdd();
    const g = S.activeLayer().cels.get(0).getContext('2d'); g.fillStyle = '#36c'; g.fillRect(200, 100, 100, 200); g.fillStyle = '#c33'; g.fillRect(300, 120, 120, 30); S.scope('refreshStage(); SEP.joint = true; SEP.mode = "ink"'); S.CMD.sepPartTool(); });
  // select only the arm with a rectangle selection, then New layer
  await SF(() => window.__sketchforge.scope("combineSel(g => { g.fillStyle = '#000'; g.fillRect(302, 110, 130, 50); }, 'replace')"));
  await pg.click('#selBar [data-a=seplayer]');
  const j = await SF(() => { const S = window.__sketchforge, nl = S.activeLayer(), body = S.state.layers.find(l => l.name === 'Layer 2'); return { name: nl.name, parent: nl.parent, body: body.id, px: nl.px, py: nl.py, tool: S.state.tool }; });
  check('the arm follows the body with a joint where they touch: ' + JSON.stringify(j), +j.parent === j.body && Math.abs(j.px - 302) < 20 && j.py > 115 && j.py < 155 && j.tool === 'bonepose');
  await SF(() => { const S = window.__sketchforge; for (let i = 0; i < 3 && S.state.layers.length > 3; i++) S.CMD.undo(); });
  check('undo puts the arm back', await SF(() => window.__sketchforge.state.layers.length === 3 && window.__sketchforge.activeLayer().cels.get(0).getContext('2d').getImageData(350, 135, 1, 1).data[3] === 255));
  // 4. stabiliser remembered per brush
  await SF(() => window.__sketchforge.scope("selectGroup('pen'); selectTool('pen')"));
  await pg.click('#propBody .stabq [data-v="0.8"]');
  await SF(() => window.__sketchforge.scope("selectTool('pencil')"));
  const pencil = await SF(() => window.__sketchforge.scope('settings.pencil.smooth'));
  await pg.reload(); await pg.waitForFunction(() => window.__sketchforgeReady); await pg.waitForTimeout(800);
  const st = await SF(() => [window.__sketchforge.scope('settings.pen.smooth'), window.__sketchforge.scope('settings.pencil.smooth')]);
  check('pen stabiliser High is remembered after a restart, the pencil keeps its own: ' + st, st[0] === 0.8 && st[1] === pencil);
  // 5. trace image
  await SF(() => { const S = window.__sketchforge; S.newDocument(400, 300, 12, 1, false, 'Trace'); S.CMD.layerAdd();
    const g = S.activeLayer().cels.get(0).getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 400, 300); g.fillStyle = '#222'; g.beginPath(); g.arc(200, 150, 80, 0, 7); g.fill(); S.scope('refreshStage()'); });
  await SF(() => window.__sketchforge.CMD.traceImage());
  check('Trace dialog shows a preview', await SF(() => !!document.querySelector('#traceDlg canvas')));
  await pg.click('#traceDlg [data-a=ok]');
  const tr = await SF(() => { const S = window.__sketchforge, L = S.state.layers, t = L.find(l => l.name === 'Trace'), src = L.find(l => l.name === 'Layer 2'); const g = t.cels.get(0).getContext('2d');
    return { names: L.map(l => l.name), draft: t.draft, hidden: !src.visible, active: S.activeLayer().name, edge: g.getImageData(280, 150, 1, 1).data[3] + g.getImageData(279, 150, 1, 1).data[3] + g.getImageData(281, 150, 1, 1).data[3], blue: g.getImageData(280, 150, 1, 1).data[2] || g.getImageData(279, 150, 1, 1).data[2], inside: g.getImageData(200, 150, 1, 1).data[3] }; });
  check('trace: blue lines on the circle edge, on a draft layer, picture hidden, Ink active: ' + JSON.stringify(tr), tr.draft && tr.hidden && tr.active === 'Ink' && tr.edge > 0 && tr.blue > 200 && tr.inside === 0);
  await SF(() => window.__sketchforge.CMD.undo());
  check('undo removes the trace layers', await SF(() => window.__sketchforge.state.layers.length === 3 && window.__sketchforge.state.layers[2].visible));
  await pg.screenshot({ path: out + '/tools320.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
