// 3.19: Lasso eraser, Recolour part (keep shading), Separate part "Area between lines", Liquify modes + pressure.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8936, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  await SF(() => { const S = window.__sketchforge; S.newDocument(600, 400, 12, 1, false, 'T319'); S.CMD.layerAdd();
    const g = S.activeLayer().cels.get(0).getContext('2d'); g.fillStyle = '#000'; g.fillRect(50, 50, 200, 200); g.fillStyle = '#444'; g.fillRect(60, 60, 30, 30);
    g.strokeStyle = '#000'; g.lineWidth = 4; g.strokeRect(350, 100, 120, 120); S.scope('refreshStage()'); });
  const px = (x, y) => SF(([x, y]) => [...window.__sketchforge.activeLayer().cels.get(0).getContext('2d').getImageData(x, y, 1, 1).data], [x, y]);
  // lasso eraser
  check('Eraser group has the Lasso eraser, Fill group has Recolour part', await SF(() => { const G = window.__sketchforge.scope('GROUPS'); return G.find(g => g.id === 'eraser').subs.includes('eraselasso') && G.find(g => g.id === 'fill').subs.includes('fillpart'); }));
  await SF(() => { const S = window.__sketchforge; S.scope("selectGroup('eraser'); selectTool('eraselasso')"); });
  const loop = [[70, 150], [150, 150], [150, 230], [70, 230], [70, 150]];
  const pts = []; for (const p of loop) pts.push(await pg.d2c(p[0], p[1]));
  await pg.mouse.move(pts[0][0], pts[0][1]); await pg.mouse.down(); for (const p of pts.slice(1)) await pg.mouse.move(p[0], p[1], { steps: 6 }); await pg.mouse.up();
  check('lasso eraser clears inside the loop only', (await px(110, 190))[3] === 0 && (await px(200, 100))[3] === 255);
  await SF(() => window.__sketchforge.CMD.undo());
  check('undo brings it back', (await px(110, 190))[3] === 255);
  // recolour part
  await SF(() => { const S = window.__sketchforge; S.scope("selectGroup('fill'); selectTool('fillpart')"); S.scope("setColor('#cc0000')"); });
  let c = await pg.d2c(200, 200); await pg.mouse.click(c[0], c[1]);
  const a = await px(200, 200), b = await px(70, 70);
  check('recolour: the part turns red ' + a, a[0] > 150 && a[1] < 40 && a[3] === 255);
  check('keep shading: the lighter patch stays lighter ' + b, b[0] > a[0] || b[1] > a[1]);
  check('the other shape is not changed', (await px(350, 150))[0] === 0);
  await SF(() => window.__sketchforge.CMD.undo());
  check('undo restores black', (await px(200, 200))[0] === 0);
  // separate part, area mode
  await SF(() => { const S = window.__sketchforge; S.CMD.sepPartTool(); S.scope("SEP.mode = 'area'"); });
  c = await pg.d2c(410, 160); await pg.mouse.click(c[0], c[1]);
  const sa = await SF(() => { const g = window.__sketchforge.scope('sel.mask').getContext('2d'); return [g.getImageData(410, 160, 1, 1).data[3], g.getImageData(500, 300, 1, 1).data[3]]; });
  check('area mode selects the inside of the closed box, not the outside ' + sa, sa[0] > 0 && sa[1] === 0);
  await SF(() => { const S = window.__sketchforge; S.scope("SEP.mode = 'ink'; deselect()"); });
  // liquify
  await SF(() => { const S = window.__sketchforge; S.scope("selectTool('liquify'); liq.mode = 'push'; liq.strength = 100"); });
  const p1 = await pg.d2c(250, 150), p2 = await pg.d2c(330, 150);
  await pg.mouse.move(p1[0], p1[1]); await pg.mouse.down(); await pg.mouse.move(p2[0], p2[1], { steps: 10 }); await pg.mouse.up();
  const pushed = (await px(270, 150))[3];
  await SF(() => window.__sketchforge.scope("liq.mode = 'restore'"));
  for (let i = 0; i < 4; i++) { await pg.mouse.move(p1[0], p1[1]); await pg.mouse.down(); await pg.mouse.move(p2[0] + 20, p2[1], { steps: 12 }); await pg.mouse.up(); }
  const back = (await px(270, 150))[3];
  check('liquify push moves ink, Restore paints the drawing back: ' + pushed + ' → ' + back, pushed > 0 && back < pushed);
  check('liquify has Twirl left and Restore options', await SF(() => { const S = window.__sketchforge; S.scope("selectTool('liquify')"); const o = [...document.querySelectorAll('#propBody option')].map(o => o.value); return o.includes('twirlL') && o.includes('restore'); }));
  await pg.screenshot({ path: out + '/tools319.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
