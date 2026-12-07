// 3.17: easing curve (drag a handle, preset, saved on the tween, changes the in-between position, one undo step);
// walk cycle guide (draft layer with a figure on 8 frames, not exported, Character layer active, Animation mode);
// Brush pack 2 (12 brushes in 3 tabs, each paints); pixel part 2 (swap colours, animation tags in the sprite-sheet JSON
// + Aseprite JSON, level from a tileset with the Tile stamp, animated tile preview).
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8933, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  // ---- easing curve ----
  await SF(() => { const S = window.__sketchforge; S.newDocument(400, 300, 12, 12, false, 'Ease'); S.CMD.layerAdd(); const l = S.activeLayer(), c = l.cels.get(0);
    c.getContext('2d').fillRect(10, 10, 20, 20); c._xf = { ...S.scope('IDENT'), tween: true }; const c2 = S.scope('copyCel')(c); c2._xf = { ...S.scope('IDENT'), x: 300 }; l.cels.set(10, c2); S.gotoFrame(5); });
  const x5 = () => SF(() => { const S = window.__sketchforge; return S.scope('frameParams')(S.activeLayer(), 5).p.x; });
  const lin = await x5();
  check('linear tween: frame 5 is half way (150): ' + lin, Math.abs(lin - 150) < 1);
  check('Animation menu has Easing curve and Walk cycle guide', await SF(() => ['easeCurve', 'walkGuide'].every(c => window.__sketchforge.MENUS.find(m => m[0] === 'Animation')[1].some(x => Array.isArray(x) && x[1] === c))));
  await SF(() => window.__sketchforge.CMD.easeCurve());
  check('Easing curve dialog opens', await SF(() => !!document.querySelector('#easeDlg[open]')));
  await pg.click('#easeDlg [data-p="1"]'); // Ease in
  const cv = await pg.$('#easeDlg canvas'), bb = await cv.boundingBox(); // drag handle 2 (at 1,1 → top right) down a bit
  await pg.mouse.move(bb.x + 200 * bb.width / 240, bb.y + 40 * bb.height / 240); await pg.mouse.down(); await pg.mouse.move(bb.x + 190 * bb.width / 240, bb.y + 60 * bb.height / 240, { steps: 3 }); await pg.mouse.up();
  const u0 = await SF(() => window.__sketchforge.history.undo.length);
  await pg.click('#easeDlg [data-a=ok]'); await pg.waitForTimeout(150);
  const cur = await SF(() => window.__sketchforge.activeLayer().cels.get(0)._xf.curve);
  check('curve saved on the tween: ' + JSON.stringify(cur), Array.isArray(cur) && cur.length === 4 && cur[0] === 0.42);
  const ein = await x5();
  check('ease in: frame 5 is behind half way: ' + ein.toFixed(1), ein < 140);
  check('one undo step', (await SF(() => window.__sketchforge.history.undo.length)) === u0 + 1);
  check('saved in the file', await SF(async () => { const o = await window.__sketchforge.scope('buildDocObject')(); return !!(o.layers.find(l => l.cels.some(c => c.xf && c.xf.curve))); }));
  await SF(() => window.__sketchforge.CMD.undo());
  check('undo: linear again', Math.abs((await x5()) - 150) < 1);
  // ---- walk cycle ----
  await SF(() => window.__sketchforge.newDocument(600, 600, 1, 12, false, 'Walk'));
  await SF(() => window.__sketchforge.CMD.walkGuide()); await pg.click('#walkDlg [data-a=ok]'); await pg.waitForTimeout(300);
  const w = await SF(() => { const S = window.__sketchforge, st = S.state, g = st.layers.find(l => l.draft); return { n: st.frameCount, guide: !!g, cels: g && g.cels.size, act: S.activeLayer().name, mode: st.mode }; });
  console.log('     ' + JSON.stringify(w));
  check('walk guide: 8 frames, a figure on each, Character layer active, Animation mode', w.n === 8 && w.guide && w.cels === 8 && w.act === 'Character' && w.mode === 'anim');
  check('the guide is not exported', await SF(() => { const c = window.__sketchforge.compositeFrame(3, { skipPaper: true }), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; }));
  check('frames differ (the figure walks)', await SF(() => { const g = window.__sketchforge.state.layers.find(l => l.draft); return g.cels.get(0).toDataURL() !== g.cels.get(2).toDataURL(); }));
  await SF(() => window.__sketchforge.gotoFrame(2)); await pg.screenshot({ path: out + '/walk.png' });
  // ---- brush pack 2 ----
  const g2 = await SF(() => { const g = window.__sketchforge.GROUPS.find(x => x.id === 'pack2'); return g && { n: g.subs.length, tabs: g.tabs.map(t => t[0]).join('|'), ids: g.subs }; });
  check('Brush pack 2: 12 brushes, 3 tabs: ' + (g2 && g2.tabs), g2 && g2.n === 12 && g2.tabs === 'Watercolour|Ink & marker|Texture');
  await SF(() => { const S = window.__sketchforge; S.newDocument(1000, 900, 1, 12, false, 'Pack2'); S.CMD.layerAdd(); S.setColor('#2050c0'); });
  let painted = 0;
  for (let i = 0; i < g2.ids.length; i++) {
    const y = 40 + i * 68; await SF(id => window.__sketchforge.selectTool(id), g2.ids[i]);
    await pg.strokeDoc([[100, y], [400, y - 15], [700, y + 15], [900, y]]);
    if ((await pg.inkAt(500, y)) + (await pg.inkAt(700, y + 15)) > 0) painted++; else console.log('     no ink: ' + g2.ids[i]);
  }
  check(`each pack-2 brush paints (${painted}/12)`, painted === 12);
  await pg.screenshot({ path: out + '/brushpack2.png' });
  // ---- pixel part 2 ----
  await SF(() => { const S = window.__sketchforge; S.scope('pixelNew')('sprite', { fw: 16, frames: 4, fps: 8 }); const l = S.activeLayer();
    for (let f = 0; f < 4; f++) { const c = S.scope('makeCel')(false), g = c.getContext('2d'); g.fillStyle = '#ff0000'; g.fillRect(f, 2, 4, 4); g.fillStyle = '#0000ff'; g.fillRect(8, 8, 2, 2); l.cels.set(f, c); } S.scope('bindAll(state.frame); refreshStage()'); });
  await SF(() => window.__sketchforge.CMD.pxSwap()); await pg.waitForTimeout(150);
  const sw = await SF(() => [...document.querySelectorAll('#pxSwapDlg input[data-from]')].map(i => i.dataset.from));
  check('swap colours lists the colours used: ' + sw, sw.length === 2 && sw[0] === '#ff0000');
  await SF(() => { const i = document.querySelector('#pxSwapDlg input[data-from="#ff0000"]'); i.value = '#00aa00'; });
  await pg.click('#pxSwapDlg [data-a=ok]'); await pg.waitForTimeout(150);
  const rc = await SF(() => { const l = window.__sketchforge.activeLayer(); return [0, 3].map(f => [...l.cels.get(f).getContext('2d').getImageData(f + 1, 3, 1, 1).data].join()).concat([...l.cels.get(2).getContext('2d').getImageData(8, 8, 1, 1).data].join()); });
  check('every frame recoloured, other colours kept: ' + rc.join(' | '), rc[0] === '0,170,0,255' && rc[1] === '0,170,0,255' && rc[2] === '0,0,255,255');
  await SF(() => window.__sketchforge.CMD.undo());
  check('one undo brings red back', await SF(() => window.__sketchforge.activeLayer().cels.get(3).getContext('2d').getImageData(4, 3, 1, 1).data[0] === 255));
  await SF(() => window.__sketchforge.CMD.pxTags()); await pg.fill('#pxTagName', 'walk'); await pg.fill('#pxTagFrom', '1'); await pg.fill('#pxTagTo', '3'); await pg.click('#pxTagDlg [data-a=add]');
  await pg.click('#pxTagDlg [data-a=ok]');
  check('tag saved', await SF(() => JSON.stringify(window.__sketchforge.state.pixelTags) === '[{"name":"walk","from":0,"to":2}]'));
  const js = await SF(async () => window.__sketchforge.scope('pixelSpriteSheet')(1));
  check('sprite-sheet JSON has the animation', js.animations && js.animations.walk && js.animations.walk.frames.join() === '0,1,2');
  // level
  await SF(() => { const S = window.__sketchforge; S.scope('pixelNew')('tiles', { tile: 8, cols: 4, rows: 2 }); S.CMD.layerAdd(); const g = S.activeLayer().cels.get(0).getContext('2d'); g.fillStyle = '#00ff00'; g.fillRect(0, 0, 8, 8); g.fillStyle = '#884400'; g.fillRect(8, 0, 8, 8); S.scope('refreshStage()'); });
  await SF(() => window.__sketchforge.CMD.pxLevel()); await pg.waitForTimeout(400);
  const lv = await SF(() => { const st = window.__sketchforge.state; return { w: st.w, h: st.h, ts: st.tileSheet && st.tileSheet.ts, tool: st.tool, pick: !document.querySelector('#tilePick').hidden }; });
  check('level from the tileset: 20 × 12 tiles, Tile stamp, tile picker: ' + JSON.stringify(lv), lv.w === 160 && lv.h === 96 && lv.ts === 8 && lv.tool === 'pxtile' && lv.pick);
  await pg.waitForTimeout(300);
  await SF(() => { const S = window.__sketchforge; S.CMD.layerAdd(); S.scope('PIXEL.tileIdx = 1'); });
  await pg.strokeDoc([[4, 4], [28, 4]]);
  const t = await SF(() => { const c = window.__sketchforge.activeLayer().cels.get(0).getContext('2d'); return [0, 8, 16, 24].map(x => [...c.getImageData(x + 2, 2, 1, 1).data].slice(0, 3).join()); });
  check('Tile stamp places the brown tile on 4 grid cells: ' + t.join(' | '), t.every(v => v === '136,68,0'));
  check('tile sheet saved with the level', await SF(async () => !!(await window.__sketchforge.scope('buildDocObject')()).tileSheet));
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
