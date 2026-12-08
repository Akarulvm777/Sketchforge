// 3.18: Separate part — click a piece of the drawing to select it, ✂ New layer (on the bar under the selection) cuts it onto its own layer;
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
  check('clicking a part selects it (like a selection tool), nothing is cut yet', await SF(() => { const S = window.__sketchforge; return S.scope('sel.active') && S.state.layers.length === 3; }) && (await inkAt('Layer 2', 90, 90)) === 255);
  const bar = await SF(() => { const b = document.querySelector('#selBar'), r = b.getBoundingClientRect(), S = window.__sketchforge, v = S.view, vp = document.querySelector('#viewport').getBoundingClientRect(); const bb = S.scope('sel.bb'); const bottom = S.scope('docToScreen(' + bb.x + ',' + (bb.y + bb.h) + ')')[1] + vp.top; return { shown: !b.hidden && !!b.querySelector('[data-a=seplayer]'), top: r.top, bottom }; });
  check('the bar shows just under the selection with ✂ New layer: ' + Math.round(bar.top) + ' vs ' + Math.round(bar.bottom), bar.shown && bar.top >= bar.bottom && bar.top - bar.bottom < 40);
  await pg.click('#selBar [data-a=seplayer]');
  const names = await SF(() => window.__sketchforge.state.layers.map(l => l.name));
  check('a new layer "Part 1" above, and it is active: ' + names.join(', '), names[names.length - 1] === 'Part 1' && await SF(() => window.__sketchforge.activeLayer().name === 'Part 1'));
  check('the clicked square (and its piece across a 2 px gap) is on the new layer', (await inkAt('Part 1', 90, 90)) === 255 && (await inkAt('Part 1', 150, 75)) === 255);
  check('…and cut from the old layer (not copied)', (await inkAt('Layer 2', 90, 90)) === 0 && (await inkAt('Layer 2', 150, 75)) === 0);
  check('other parts stay on the old layer', (await inkAt('Layer 2', 380, 130)) === 255 && (await inkAt('Part 1', 380, 130)) === 0);
  // Shift+click adds another piece to the selection
  check('3.20: New layer switches to Bone: pose so the part can bend at its joint', await SF(() => window.__sketchforge.state.tool === 'bonepose' && !!window.__sketchforge.activeLayer().parent));
  await SF(() => { const S = window.__sketchforge; S.state.activeId = S.state.layers.find(l => l.name === 'Layer 2').id; S.CMD.sepPartTool(); });
  const a1 = await pg.d2c(380, 130), a2 = await pg.d2c(470, 270);
  await pg.mouse.click(a1[0], a1[1]); await pg.keyboard.down('Shift'); await pg.mouse.click(a2[0], a2[1]); await pg.keyboard.up('Shift');
  check('Shift+click selects two pieces', await SF(() => { const g = window.__sketchforge.scope('sel.mask').getContext('2d'); return g.getImageData(380, 130, 1, 1).data[3] > 0 && g.getImageData(470, 270, 1, 1).data[3] > 0; }));
  await SF(() => window.__sketchforge.scope('deselect()'));
  await SF(() => { const S = window.__sketchforge; for (let i = 0; i < 6 && S.state.layers.length > 3; i++) S.CMD.undo(); });
  check('undo puts the part back on its layer', (await SF(() => window.__sketchforge.state.layers.length)) === names.length - 1 && (await inkAt('Layer 2', 90, 90)) === 255);
  // selection → new layer
  await SF(() => { const S = window.__sketchforge, g = S.scope('selCtx()'); g.fillStyle = '#fff'; g.fillRect(440, 240, 70, 70); S.scope('sel.active = true; sel.bb = {x: 440, y: 240, w: 70, h: 70}'); });
  await pg.keyboard.press('Control+Shift+X');
  check('Ctrl+Shift+X moves the selection to its own layer', (await inkAt('Part 2', 470, 270)) === 255 && (await inkAt('Layer 2', 470, 270)) === 0 && (await inkAt('Layer 2', 380, 130)) === 255);
  // a rectangle selection: ✂ New layer on its bar takes only the selected half
  await SF(() => { const S = window.__sketchforge; S.state.activeId = S.state.layers.find(l => l.name === 'Layer 2').id; S.scope("combineSel(g => { g.fillStyle = '#000'; g.fillRect(340, 90, 40, 80); }, 'replace')"); });
  await pg.click('#selBar [data-a=seplayer]');
  check('✂ New layer takes only the selected half', (await inkAt('Part 3', 360, 130)) === 255 && (await inkAt('Part 3', 395, 130)) === 0 && (await inkAt('Layer 2', 395, 130)) === 255);
  await pg.screenshot({ path: out + '/seppart.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
