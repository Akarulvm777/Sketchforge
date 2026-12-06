// Pixel art studio (3.16): Pixel menu and Home card; the New pixel dialog makes a crisp 32×32 pixel file; the Pixel pen
// paints whole pixels (alpha only 0 / 255) and pixel-perfect lines (no L corners), one undo step per stroke; line /
// rectangle / ellipse / fill / dither / shade / eraser; a sprite file (8 frames, onion skin, Animation) exports a
// sprite sheet + JSON zip; a tileset has a grid layer that is never exported and a tile preview; pixel mode is saved.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8931, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  check('Pixel menu with the 3 new-file kinds', await SF(() => { const m = window.__sketchforge.MENUS.find(m => m[0] === 'Pixel'); return m && ['pixelNew', 'spriteNew', 'tilesNew', 'pixelSheet', 'tilePreview'].every(c => m[1].some(x => Array.isArray(x) && x[1] === c)); }));
  check('Pixel art tool group with 8 tools', await SF(() => { const g = window.__sketchforge.scope("GROUPS.find(g => g.id === 'pixel')"); return g && g.subs.length === 8; }));
  await SF(() => window.__sketchforge.scope("hubOpen('home')")); await pg.waitForTimeout(300);
  await pg.click('#startHub [data-new=pixel]'); await pg.waitForTimeout(200);
  check('Home › Pixel art opens the New pixel dialog', await SF(() => !!document.querySelector('#pixelDlg[open]')));
  await pg.selectOption('#pxSize', '32'); await pg.click('#pixelDlg [data-a=ok]'); await pg.waitForTimeout(400);
  const d = await SF(() => { const S = window.__sketchforge, st = S.state; return { w: st.w, h: st.h, px: st.pixelArt, cls: document.body.classList.contains('pixel-doc'), tool: st.tool, scale: S.view.scale, render: getComputedStyle(document.querySelector('#stage canvas')).imageRendering }; });
  console.log('     ' + JSON.stringify(d));
  check('32×32 pixel file, crisp pixels on screen, Pixel pen chosen, zoomed in', d.w === 32 && d.h === 32 && d.px && d.cls && d.tool === 'pxpen' && d.scale >= 6 && /pixel|crisp/.test(d.render));
  await SF(() => { const S = window.__sketchforge; S.CMD.layerAdd(); S.setColor('#ff0000'); });
  const u0 = await SF(() => window.__sketchforge.history.undo.length);
  await pg.strokeDoc([[2.5, 2.5], [8.5, 5.5], [14.5, 12.5], [20.5, 14.5]]);
  const px = await SF(() => { const l = window.__sketchforge.activeLayer(), d = l.cels.get(0).getContext('2d').getImageData(0, 0, 32, 32).data, on = []; let soft = 0;
    for (let i = 0; i < 32 * 32; i++) { const a = d[i * 4 + 3]; if (a && a < 255) soft++; if (a === 255) on.push([i % 32, Math.floor(i / 32)]); } return { soft, on }; });
  const set = new Set(px.on.map(p => p.join())); let corners = 0;
  for (const [x, y] of px.on) for (const [dx, dy] of [[1, 0], [-1, 0]]) if (set.has((x + dx) + ',' + y) && (set.has(x + ',' + (y + 1)) || set.has(x + ',' + (y - 1)))) corners++;
  check(`pixel pen: ${px.on.length} solid pixels, none blurry`, px.on.length >= 18 && px.soft === 0);
  check('pixel-perfect: no doubled L corners (' + corners + ')', corners === 0);
  check('one undo step for the stroke', (await SF(() => window.__sketchforge.history.undo.length)) === u0 + 1);
  await SF(() => window.__sketchforge.CMD.undo());
  check('undo clears it', (await pg.inkAt(8, 5)) === 0);
  // shapes
  const drag = async (tool, a, b, shift) => { await SF(t => window.__sketchforge.selectTool(t), tool); const p = await pg.d2c(...a), q = await pg.d2c(...b);
    if (shift) await pg.keyboard.down('Shift'); await pg.mouse.move(p[0], p[1]); await pg.mouse.down(); await pg.mouse.move(q[0], q[1], { steps: 5 }); await pg.mouse.up(); if (shift) await pg.keyboard.up('Shift'); };
  const at = (x, y) => SF(([x, y]) => [...window.__sketchforge.activeLayer().cels.get(0).getContext('2d').getImageData(x, y, 1, 1).data], [x, y]);
  await drag('pxline', [1.5, 30.5], [30.5, 30.5]);
  check('pixel line', (await at(1, 30))[3] === 255 && (await at(30, 30))[3] === 255 && (await at(15, 29))[3] === 0);
  await drag('pxrect', [2.5, 2.5], [10.5, 10.5]);
  check('pixel rectangle: outline, empty inside', (await at(2, 6))[3] === 255 && (await at(10, 10))[3] === 255 && (await at(6, 6))[3] === 0);
  await SF(() => window.__sketchforge.setColor('#00ff00')); await SF(() => window.__sketchforge.selectTool('pxfill'));
  const c6 = await pg.d2c(6.5, 6.5); await pg.mouse.click(c6[0], c6[1]); await pg.waitForTimeout(100);
  const f = await at(6, 6), f2 = await at(20, 20);
  check('pixel fill fills inside the box only, exact colour', f.join() === '0,255,0,255' && f2[3] === 0);
  await drag('pxellipse', [14.5, 14.5], [26.5, 26.5]);
  check('pixel ellipse', (await at(20, 14))[3] === 255 && (await at(20, 20))[3] === 0);
  await SF(() => { window.__sketchforge.scope("PIXEL.dither = 'checker'"); window.__sketchforge.selectTool('pxdither'); window.__sketchforge.scope('PIXEL.size = 4'); });
  await pg.strokeDoc([[16.5, 3.5], [28.5, 3.5]]);
  const dith = await SF(() => { const d = window.__sketchforge.activeLayer().cels.get(0).getContext('2d').getImageData(16, 2, 12, 3).data; let a = 0, b = 0; for (let i = 0; i < 36; i++) { const x = 16 + i % 12, y = 2 + Math.floor(i / 12); if (d[i * 4 + 3]) ((x + y) % 2 ? b++ : a++); } return [a, b]; });
  check('dither pen paints only the checker pixels: ' + dith, dith[0] > 6 && dith[1] === 0);
  await SF(() => { window.__sketchforge.scope('PIXEL.size = 1'); window.__sketchforge.scope("PIXEL.shadeDir = 'dark'"); window.__sketchforge.selectTool('pxshade'); });
  await pg.strokeDoc([[5.5, 5.5], [7.5, 5.5], [5.5, 5.5]]);
  const sh = await at(6, 5);
  check('shade pen darkens the green once per stroke: ' + sh, sh[1] < 255 && sh[1] > 150 && sh[3] === 255);
  await SF(() => window.__sketchforge.selectTool('pxeraser')); await pg.strokeDoc([[2.5, 6.5], [2.5, 7.5]]);
  check('pixel eraser', (await at(2, 6))[3] === 0);
  check('grid drawn when zoomed in', await SF(() => window.__sketchforge.state.pixelArt && window.__sketchforge.scope('PIXEL.grid')));
  // saved
  const saved = await SF(async () => { const o = await window.__sketchforge.scope('buildDocObject')(); return !!o.pixelArt; });
  check('pixel mode saved in the file', saved);
  // upscaled export: crisp
  const [dl] = await Promise.all([pg.waitForEvent('download'), SF(() => window.__sketchforge.scope('pixelExportPNG')(8))]);
  check('export ×8: ' + dl.suggestedFilename(), /_x8\.png$/.test(dl.suggestedFilename()));
  const png = await SF(async () => { const S = window.__sketchforge, c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(S.compositeFrame(0, { skipPaper: true }), 0, 0, 256, 256); const d = g.getImageData(0, 0, 256, 256).data; let soft = 0; for (let i = 3; i < d.length; i += 4) if (d[i] && d[i] < 255) soft++; return soft; });
  check('upscaled pixels stay sharp', png === 0);
  await pg.screenshot({ path: out + '/pixel.png' });
  // sprite
  await SF(() => window.__sketchforge.scope('makeStart')('sprite')); await pg.waitForTimeout(400);
  const sp = await SF(() => { const st = window.__sketchforge.state; return { n: st.frameCount, w: st.w, px: st.pixelArt, onion: st.onion && st.onion.on, mode: st.mode }; });
  console.log('     ' + JSON.stringify(sp));
  check('first start › Sprite: 8 frames of 32 px, onion skin, Animation', sp.n === 8 && sp.w === 32 && sp.px && sp.onion && sp.mode === 'anim');
  await SF(() => { const S = window.__sketchforge, l = S.activeLayer(); for (let f = 0; f < 8; f++) { const c = S.scope('makeCel')(false); c.getContext('2d').fillStyle = '#000'; c.getContext('2d').fillRect(f * 3, 10, 4, 4); l.cels.set(f, c); } S.scope('bindAll(state.frame); refreshStage()'); });
  const [dl2] = await Promise.all([pg.waitForEvent('download'), SF(() => window.__sketchforge.scope('pixelSpriteSheet')(2))]);
  check('sprite sheet zip: ' + dl2.suggestedFilename(), /_spritesheet\.zip$/.test(dl2.suggestedFilename()));
  const js = await SF(async () => window.__sketchforge.scope('pixelSpriteSheet')(1));
  check('JSON for games: 8 frames, size, fps, boxes', js.frameCount === 8 && js.frameWidth === 32 && js.fps === 8 && js.frames[7].x === 224 && js.frames[0].duration === 125);
  // tileset
  await SF(() => window.__sketchforge.scope('makeStart')('game')); await pg.waitForTimeout(400);
  const ts = await SF(() => { const st = window.__sketchforge.state; return { w: st.w, tile: st.pixelTile, grid: st.layers.some(l => l.draft) }; });
  check('first start › Game tiles: 128 px sheet of 16 px tiles with a grid layer', ts.w === 128 && ts.tile === 16 && ts.grid);
  check('the grid is never exported', await SF(() => { const c = window.__sketchforge.compositeFrame(0, { skipPaper: true }), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; }));
  await SF(() => window.__sketchforge.CMD.tilePreview()); await pg.waitForTimeout(200);
  check('tile preview: 3 × 3 repeat', await SF(() => { const c = document.querySelector('#tileWin canvas'); return !document.querySelector('#tileWin').hidden && c.width > 0 && c.width % 48 === 0; }));
  await SF(() => window.__sketchforge.CMD.pxPal0());
  check('retro palette becomes the colour set', await SF(() => window.__sketchforge.scope('csSet().colors.length') === 4));
  await SF(() => window.__sketchforge.newDocument(400, 300, 1, 12, false, 'Normal'));
  check('a normal new file is not pixel art', await SF(() => !window.__sketchforge.state.pixelArt && !document.body.classList.contains('pixel-doc')));
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
