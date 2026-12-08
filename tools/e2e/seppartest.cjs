// 3.18: Separate part — click a piece of the drawing and it is cut onto its own new layer (not copied);
// a selection can be moved to a new layer too (Ctrl+Shift+X); one undo step brings everything back.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8935, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  await SF(() => { const S = window.__sketchforge; S.newDocument(600, 400, 12, 1, false, 'Sep'); S.CMD.layerAdd();
    const g = S.activeLayer().cels.get(0).getContext('2d'); g.fillStyle = '#000'; g.fillRect(50, 50, 80, 80); g.fillRect(132, 60, 30, 30); /* 2 px gap: same part */ g.fillRect(350, 100, 60, 60); g.fillRect(450, 250, 40, 40); S.scope('refreshStage()'); });
  const inkAt = (name, x, y) => SF(([n, x, y]) => { const l = window.__sketchforge.state.layers.find(l => l.name === n); const c = l && l.cels.get(0); return c ? c.getContext('2d').getImageData(x, y, 1, 1).data[3] : -1; }, [name, x, y]);
  check('Auto select group has the Separate part tool', await SF(() => window.__sketchforge.scope('GROUPS').find(g => g.id === 'wand').subs.includes('seppart')));
  await SF(() => window.__sketchforge.CMD.sepPartTool());
  const p = await pg.d2c(90, 90); await pg.mouse.click(p[0], p[1]);
  const names = await SF(() => window.__sketchforge.state.layers.map(l => l.name));
  check('a new layer "Part 1" above, and it is active: ' + names.join(', '), names[names.length - 1] === 'Part 1' && await SF(() => window.__sketchforge.activeLayer().name === 'Part 1'));
  check('the clicked square (and its piece across a 2 px gap) is on the new layer', (await inkAt('Part 1', 90, 90)) === 255 && (await inkAt('Part 1', 150, 75)) === 255);
  check('…and cut from the old layer (not copied)', (await inkAt('Layer 2', 90, 90)) === 0 && (await inkAt('Layer 2', 150, 75)) === 0);
  check('other parts stay on the old layer', (await inkAt('Layer 2', 380, 130)) === 255 && (await inkAt('Part 1', 380, 130)) === 0);
  await SF(() => window.__sketchforge.CMD.undo());
  check('one undo puts it back', (await SF(() => window.__sketchforge.state.layers.length)) === names.length - 1 && (await inkAt('Layer 2', 90, 90)) === 255);
  // selection → new layer
  await SF(() => { const S = window.__sketchforge, g = S.scope('selCtx()'); g.fillStyle = '#fff'; g.fillRect(440, 240, 70, 70); S.scope('sel.active = true; sel.bb = {x: 440, y: 240, w: 70, h: 70}'); });
  await pg.keyboard.press('Control+Shift+X');
  check('Ctrl+Shift+X moves the selection to its own layer', (await inkAt('Part 2', 470, 270)) === 255 && (await inkAt('Layer 2', 470, 270)) === 0 && (await inkAt('Layer 2', 380, 130)) === 255);
  // click inside a selection with the tool = take the selection
  await SF(() => { const S = window.__sketchforge; S.state.activeId = S.state.layers.find(l => l.name === 'Layer 2').id; const g = S.scope('selCtx()'); g.fillStyle = '#fff'; g.fillRect(340, 90, 40, 80); S.scope('sel.active = true'); S.CMD.sepPartTool(); });
  const q = await pg.d2c(360, 130); await pg.mouse.click(q[0], q[1]);
  check('clicking inside a selection takes only the selected half', (await inkAt('Part 3', 360, 130)) === 255 && (await inkAt('Part 3', 395, 130)) === 0 && (await inkAt('Layer 2', 395, 130)) === 255);
  await pg.screenshot({ path: out + '/seppart.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
