// 3.22: export the selected part, quick export presets, layer panel: find, thumbnail size, folder lock, merge ticked.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8937, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  await SF(() => { const S = window.__sketchforge; S.newDocument(300, 200, 12, 1, false, 'P22');
    for (let i = 0; i < 4; i++) S.CMD.layerAdd();
    const L = S.state.layers; L[1].name = 'Red'; L[2].name = 'Blue'; L[3].name = 'Green ink'; L[4].name = 'Top';
    let g = L[1].cels.get(0).getContext('2d'); g.fillStyle = '#f00'; g.fillRect(20, 20, 60, 60);
    g = L[2].cels.get(0).getContext('2d'); g.fillStyle = '#00f'; g.fillRect(50, 50, 60, 60);
    g = L[3].cels.get(0).getContext('2d'); g.fillStyle = '#0a0'; g.fillRect(200, 100, 30, 30);
    S.state.activeId = L[1].id; S.scope('renderLayers(); refreshStage()');
    window.__dl = []; S.scope('download = (b, n) => { window.__dl.push({ n, b }); }'); });
  const pix = () => SF(async () => { const d = window.__dl[window.__dl.length - 1], im = await createImageBitmap(d.b), c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); return { n: d.n, w: im.width, h: im.height, at: (x, y) => 0, data: Array.from(g.getImageData(0, 0, im.width, im.height).data) }; });
  const at = (p, x, y) => p.data.slice((y * p.w + x) * 4, (y * p.w + x) * 4 + 4);

  // selection → export, from the selection bar
  await SF(() => window.__sketchforge.scope("combineSel(g => { g.fillStyle = '#000'; g.fillRect(30, 30, 40, 30); }, 'replace')"));
  await pg.waitForTimeout(300);
  check('selection bar has ⬇ Export', await SF(() => !!document.querySelector('#selBar [data-a=export]')));
  await pg.click('#selBar [data-a=export]'); await pg.waitForTimeout(200);
  check('the export window says the selected part', await SF(() => /selected part/.test(document.querySelector('#imgxDlg p').textContent) && !!document.querySelector('#imgxFrom')));
  await SF(() => { const d = document.querySelector('#imgxDlg'); d.querySelector('#imgxFmt').value = 'png'; d.querySelector('#imgxBg').value = 'none'; d.querySelector('#imgxScale').value = '1'; d.querySelector('#imgxTrim').checked = false; d.querySelector('#imgxFmt').onchange(); });
  await pg.click('#imgxDlg [data-a=ok]'); await pg.waitForTimeout(400);
  let p = await pix();
  check(`only the selected box is saved: ${p.n} ${p.w}×${p.h}`, /part\.png$/.test(p.n) && p.w === 40 && p.h === 30 && at(p, 5, 5)[0] === 255 && at(p, 5, 5)[3] === 255);
  // everything you see
  await SF(() => { window.__sketchforge.CMD.exportSelection(); const d = document.querySelector('#imgxDlg'); d.querySelector('#imgxFrom').value = 'all'; d.querySelector('#imgxFrom').onchange(); });
  await pg.click('#imgxDlg [data-a=ok]'); await pg.waitForTimeout(400);
  p = await pix();
  check('“Everything you see” includes the blue layer above', at(p, 35, 25)[2] === 255 && at(p, 35, 25)[0] === 0);
  await SF(() => window.__sketchforge.scope('deselect()'));

  // quick preset: Instagram post = 1080 × 1080 JPEG; sticker = 512 PNG see-through
  await SF(() => { window.__sketchforge.CMD.exportImage(); document.querySelector('#imgxDlg [data-pre=insta]').click(); });
  check('Instagram preset: 1080 × 1080 JPEG', await SF(() => /^1080 × 1080/.test(document.querySelector('#imgxDlg .imgxinfo').textContent) && document.querySelector('#imgxFmt').value === 'jpeg'));
  await pg.click('#imgxDlg [data-a=ok]'); await pg.waitForTimeout(500);
  p = await pix(); check(`saved ${p.n} ${p.w}×${p.h}`, /\.jpg$/.test(p.n) && p.w === 1080 && p.h === 1080);
  await SF(() => { const S = window.__sketchforge; S.state.activeId = S.state.layers.find(l => l.name === 'Red').id; S.CMD.exportLayer(); document.querySelector('#imgxDlg [data-pre=sticker]').click(); });
  await pg.click('#imgxDlg [data-a=ok]'); await pg.waitForTimeout(500);
  p = await pix(); check(`sticker preset: ${p.w}×${p.h}, the trimmed red square fills it`, p.w === 512 && p.h === 512 && at(p, 256, 256)[0] === 255 && at(p, 256, 256)[3] === 255 && at(p, 2, 2)[3] === 255);
  await SF(() => { window.__sketchforge.CMD.exportImage(); document.querySelector('#imgxDlg [data-pre=a4]').click(); });
  await pg.click('#imgxDlg [data-a=ok]'); await pg.waitForTimeout(800);
  p = await SF(async () => { const d = window.__dl[window.__dl.length - 1]; const t = await d.b.text(); return { n: d.n, box: (t.match(/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/) || []).slice(1) }; });
  check('A4 preset: PDF at 300 dpi = 595 × 842 pt: ' + p.box.join(' × '), /\.pdf$/.test(p.n) && Math.abs(+p.box[0] - 595.2) < 1 && Math.abs(+p.box[1] - 841.9) < 1);

  // layer panel: find
  await pg.fill('#layerFind', 'ink'); await pg.waitForTimeout(150);
  check('find a layer: only “Green ink” is listed', await SF(() => { const n = [...document.querySelectorAll('#layerList .layer-item')]; return n.length === 1 && /Green ink/.test(n[0].textContent); }));
  await pg.fill('#layerFind', ''); await pg.waitForTimeout(150);
  check('clearing the search shows every layer again', (await SF(() => document.querySelectorAll('#layerList .layer-item').length)) === (await SF(() => window.__sketchforge.state.layers.length)));
  // thumbnail size
  const tw = () => SF(() => document.querySelector('#layerList .layer-item .thumb').getBoundingClientRect().width);
  const w0 = await tw(); await pg.click('#layerTools [data-a=thumb]'); const w1 = await tw();
  check(`thumbnail size button makes them bigger (${Math.round(w0)} → ${Math.round(w1)})`, w1 > w0 + 10);
  await pg.click('#layerTools [data-a=thumb]'); await pg.click('#layerTools [data-a=thumb]');
  // folder lock
  await SF(() => { const S = window.__sketchforge, L = S.state.layers; S.scope('groupIntoFolder')([L[3], L[4]]); });
  const lockBtn = await pg.$$('#layerList .layer-folder .mini'); // arrow, eye, lock, more
  await lockBtn[2].click(); await pg.waitForTimeout(100);
  check('🔒 on a folder locks all its layers', await SF(() => { const L = window.__sketchforge.state.layers; return L.filter(l => l.folder).length === 2 && L.filter(l => l.folder).every(l => l.locked); }));
  await (await pg.$$('#layerList .layer-folder .mini'))[2].click();
  check('…and unlocks them', await SF(() => window.__sketchforge.state.layers.filter(l => l.folder).every(l => !l.locked)));
  // merge ticked
  await SF(() => { const S = window.__sketchforge, L = S.state.layers, T = S.scope('LSEL'); T.clear(); T.add(L.find(l => l.name === 'Red').id); T.add(L.find(l => l.name === 'Green ink').id); S.scope('renderLayers()'); });
  check('the ticked bar has ⤓ Merge', await SF(() => !!document.querySelector('#layerSelBar [data-a=merge]')));
  const n0 = await SF(() => window.__sketchforge.state.layers.length);
  await pg.click('#layerSelBar [data-a=merge]'); await pg.waitForTimeout(150);
  const m = await SF(() => { const S = window.__sketchforge, L = S.state.layers, r = L.find(l => l.name === 'Red'), g = r.cels.get(0).getContext('2d'); return { n: L.length, red: g.getImageData(30, 30, 1, 1).data[0], green: g.getImageData(210, 110, 1, 1).data[1], blueStays: L.some(l => l.name === 'Blue'), gone: !L.some(l => l.name === 'Green ink') }; });
  check('merge: two ticked layers become one (Blue between them stays)', m.n === n0 - 1 && m.red === 255 && m.green > 100 && m.blueStays && m.gone);
  await SF(() => window.__sketchforge.CMD.undo());
  check('one undo brings them back', (await SF(() => window.__sketchforge.state.layers.length)) === n0);
  check('Layer menu has Merge ticked layers + Find a layer; Select menu has Export the selected part', await SF(() => { const M = window.__sketchforge.scope('MENUS'); const has = (n, id) => M.find(m => m[0] === n)[1].some(x => Array.isArray(x) && x[1] === id); return has('Layer', 'mergeTicked') && has('Layer', 'findLayer') && has('Select', 'exportSelection'); }));
  await pg.screenshot({ path: out + '/layer322.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
