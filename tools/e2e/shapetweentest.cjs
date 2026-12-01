// Shape tween (3.12): vector layer, a round ball on frame 1 and a squashed ball on frame 11 → 9 in-betweens whose
// lines change shape step by step; one undo step; running it again replaces them; saved in the file (cels[].stw);
// a normal layer gets a dissolve; Animation menu entry + dialog. Picture: frames 1, 4, 7, 11 side by side.
const H = require('./harness.cjs');
const fs = require('fs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8913, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  await SF(() => { const S = window.__sketchforge; S.newDocument(600, 400, 1, 12, false, 'Ball'); S.setColor('#000000'); S.scope('newVectorLayer()'); S.selectTool('pen'); S.settings.pen.size = 8; S.scope('setFrameCount(12)'); });
  const ring = (cx, cy, rx, ry) => { const p = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * Math.PI * 2; p.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return p; };
  await pg.strokeDoc(ring(150, 150, 60, 60)); await pg.waitForTimeout(150);
  await SF(() => { const S = window.__sketchforge; S.gotoFrame(10); S.CMD.blankKey ? S.CMD.blankKey() : S.scope('insertKeyframe(true)'); });
  await pg.strokeDoc(ring(450, 300, 90, 35)); await pg.waitForTimeout(150);
  const lines = await SF(() => { const S = window.__sketchforge, l = S.activeLayer(); return [l.vector, (l.cels.get(0)._vec || []).length, (l.cels.get(10)._vec || []).length]; });
  check('vector layer, one line on frame 1 and on frame 11: ' + lines, lines[0] && lines[1] === 1 && lines[2] === 1);
  check('Animation menu has Shape tween', await SF(() => window.__sketchforge.MENUS.find(m => m[0] === 'Animation')[1].some(x => Array.isArray(x) && x[1] === 'shapeTween')));
  await SF(() => { window.__sketchforge.gotoFrame(0); window.__sketchforge.CMD.shapeTween(); });
  check('dialog says 9 in-betweens', await SF(() => /9 in-between/.test(document.querySelector('#stwDlg').textContent)));
  const undo0 = await SF(() => window.__sketchforge.history.undo.length);
  await pg.click('#stwDlg [data-a=ok]'); await pg.waitForTimeout(300);
  const info = await SF(() => { const S = window.__sketchforge, l = S.activeLayer(); const r = [];
    for (let f = 0; f <= 10; f++) { const c = l.cels.get(f); if (!c) { r.push(null); continue; } const v = c._vec && c._vec[0]; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; if (v) for (const p of v.pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } r.push({ stw: !!c._stw, w: Math.round(x1 - x0), h: Math.round(y1 - y0), cx: Math.round((x0 + x1) / 2), ink: c._ink }); }
    return r; });
  console.log('     ' + JSON.stringify(info.map(i => i && [i.w, i.h, i.cx])));
  check('9 in-between keyframes marked _stw', info.slice(1, 10).every(i => i && i.stw && i.ink));
  const ws = info.map(i => i.w), hs = info.map(i => i.h), cxs = info.map(i => i.cx);
  check('width grows, height shrinks, centre moves right, step by step', ws.every((w, i) => !i || w >= ws[i - 1] - 1) && hs.every((h, i) => !i || h <= hs[i - 1] + 1) && cxs.every((c, i) => !i || c > cxs[i - 1]));
  check('one undo step', await SF(() => window.__sketchforge.history.undo.length) === undo0 + 1);
  // picture: frames 1, 4, 7, 11
  await SF(() => { const S = window.__sketchforge, c = document.createElement('canvas'); c.width = 4 * 300; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    [0, 3, 6, 10].forEach((f, i) => { g.drawImage(S.compositeFrame(f), i * 300, 0, 300, 200); g.strokeStyle = '#ccc'; g.strokeRect(i * 300, 0, 300, 200); }); window.__stwPng = c.toDataURL(); });
  fs.writeFileSync(out + '/shapetween.png', Buffer.from((await SF(() => window.__stwPng)).split(',')[1], 'base64'));
  // run again: replaces (still 11 keys, not more)
  await SF(() => { window.__sketchforge.gotoFrame(0); window.__sketchforge.scope('shapeTweenRun(60)'); });
  check('running again replaces the in-betweens', await SF(() => window.__sketchforge.activeLayer().cels.size) === 11);
  // undo twice: back to the two drawings
  await SF(() => { window.__sketchforge.CMD.undo(); window.__sketchforge.CMD.undo(); });
  check('undo removes them', await SF(() => window.__sketchforge.activeLayer().cels.size) === 2);
  await SF(() => window.__sketchforge.CMD.redo());
  // saved in the file
  const [dl] = await Promise.all([pg.waitForEvent('download'), pg.keyboard.press('Control+s')]);
  const p = out + '/ball.sketchforge'; await dl.saveAs(p);
  const doc = JSON.parse(fs.readFileSync(p, 'utf8')), vl = doc.layers.find(l => l.vector);
  check('saved: in-betweens keep their mark (cels[].stw)', vl && vl.cels.filter(c => c.stw).length === 9);
  // normal layer: dissolve
  await SF(() => { const S = window.__sketchforge; S.CMD.layerAdd(); S.gotoFrame(0); S.selectTool('pen'); });
  await pg.strokeDoc([[100, 300], [200, 300]]);
  await SF(() => { const S = window.__sketchforge; S.gotoFrame(4); S.scope('insertKeyframe(true)'); });
  await pg.strokeDoc([[400, 100], [500, 100]]);
  await SF(() => { const S = window.__sketchforge; S.gotoFrame(0); S.scope('shapeTweenRun(0)'); });
  const dis = await SF(() => { const l = window.__sketchforge.activeLayer(), g = l.cels.get(2).getContext('2d'); return [g.getImageData(150, 300, 1, 1).data[3], g.getImageData(450, 100, 1, 1).data[3]]; });
  check('normal layer: the middle frame shows both drawings half faded: ' + dis, dis[0] > 40 && dis[0] < 220 && dis[1] > 40 && dis[1] < 220);
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
