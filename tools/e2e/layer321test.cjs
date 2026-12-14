// 3.21: Export image (many file types, the whole picture or one layer), layer menu next to the layer,
// the layer list keeps its scroll when a layer is clicked.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8936, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  await SF(() => { const S = window.__sketchforge; S.newDocument(300, 200, 12, 1, false, 'Exp');
    for (let i = 0; i < 14; i++) S.CMD.layerAdd();
    const L = S.state.layers; L[2].name = 'Red'; L[3].name = 'Blue';
    let g = L[2].cels.get(0).getContext('2d'); g.fillStyle = '#f00'; g.fillRect(20, 20, 40, 40);
    g = L[3].cels.get(0).getContext('2d'); g.fillStyle = '#00f'; g.fillRect(200, 100, 30, 30);
    S.state.activeId = L[2].id; S.scope('renderLayers(); refreshStage()'); });
  // capture downloads
  await SF(() => { window.__dl = []; window.__sketchforge.scope('download = (b, n) => { window.__dl.push({ n, b }); }'); });
  const lastDl = () => SF(async () => { const d = window.__dl[window.__dl.length - 1]; if (!d) return null; const u = new Uint8Array(await d.b.arrayBuffer()); return { n: d.n, size: u.length, head: Array.from(u.slice(0, 8)) }; });

  // right-click on a layer: the menu opens next to it, with Export this layer
  const items = await pg.$$('#layerList .layer-item'); const it = items[items.length - 3]; await it.scrollIntoViewIfNeeded(); const b = await it.boundingBox();
  await pg.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { button: 'right' }); await pg.waitForTimeout(200);
  let m = await SF(() => { const m = document.querySelector('.lpop'); return m && { r: m.getBoundingClientRect().toJSON(), exp: [...m.querySelectorAll('button')].some(x => /Export this layer/.test(x.textContent)) }; });
  check('right-click menu opens next to the layer: ' + (m && Math.round(m.r.left) + ',' + Math.round(m.r.top)), m && Math.abs(m.r.top - (b.y + b.height / 2)) < 300 && m.r.left > 200);
  check('…and has ⬇ Export this layer', m && m.exp);
  await SF(() => document.querySelectorAll('.lpop').forEach(p => p.remove()));
  // ⋯ button: same, next to the button
  const it2 = (await pg.$$('#layerList .layer-item'))[items.length - 4]; await it2.scrollIntoViewIfNeeded(); const more = await it2.$('.lmore'); const mb = await more.boundingBox();
  await more.click(); await pg.waitForTimeout(200);
  m = await SF(() => { const m = document.querySelector('.lpop'); return m && m.getBoundingClientRect().toJSON(); });
  check('⋯ menu opens next to the button (not the top-left corner)', m && m.left > 100 && Math.abs(m.top - (mb.y + mb.height)) < 400 && !(m.left < 10 && m.top < 10));
  await SF(() => document.querySelectorAll('.lpop').forEach(p => p.remove()));
  // the list keeps its scroll
  const scroller = () => SF(() => { let e = document.querySelector('#layerList'); while (e && e.scrollHeight <= e.clientHeight + 2) e = e.parentElement; return e ? e.scrollTop : -1; });
  await SF(() => { let e = document.querySelector('#layerList'); while (e && e.scrollHeight <= e.clientHeight + 2) e = e.parentElement; if (e) e.scrollTop = 9999; });
  const st0 = await scroller(); const last = (await pg.$$('#layerList .layer-item')).pop(); const lb = await last.boundingBox();
  await pg.mouse.click(lb.x + 60, lb.y + lb.height / 2); await pg.waitForTimeout(200);
  check(`clicking a layer keeps the list where it was (${st0} → ${await scroller()})`, st0 > 0 && Math.abs((await scroller()) - st0) < 3);

  // export one layer, see-through PNG
  await SF(() => { const S = window.__sketchforge; S.state.activeId = S.state.layers.find(l => l.name === 'Red').id; S.CMD.exportLayer(); });
  check('Export layer opens the Export image window, background see-through', await SF(() => !!document.querySelector('#imgxDlg') && document.querySelector('#imgxBg').value === 'none'));
  await pg.click('#imgxDlg [data-a=ok]'); await pg.waitForTimeout(500);
  let f = await lastDl();
  check('PNG of the layer: ' + (f && f.n), f && /Red\.png$/.test(f.n) && f.head[1] === 80);
  const px = await SF(async () => { const d = window.__dl[window.__dl.length - 1], im = await createImageBitmap(d.b), c = new OffscreenCanvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); const a = (x, y) => Array.from(g.getImageData(x, y, 1, 1).data); return { w: im.width, red: a(30, 30), blue: a(210, 110), empty: a(150, 5) }; });
  check('only that layer, transparent around it', px.w === 300 && px.red[0] === 255 && px.red[3] === 255 && px.blue[3] === 0 && px.empty[3] === 0);
  // other formats, trimmed
  const formats = { jpeg: [0xFF, 0xD8], bmp: [66, 77], tiff: [73, 73], gif: [71, 73], ico: [0, 0, 1, 0], svg: [60, 63], pdf: [37, 80] };
  for (const [fmt, head] of Object.entries(formats)) {
    await SF(fmt => { window.__sketchforge.CMD.exportLayer(); const d = document.querySelector('#imgxDlg'); d.querySelector('#imgxFmt').value = fmt; d.querySelector('#imgxTrim').checked = true; d.querySelector('#imgxFmt').onchange(); }, fmt);
    const info = await SF(() => document.querySelector('#imgxDlg .imgxinfo').textContent);
    await pg.click('#imgxDlg [data-a=ok]'); await pg.waitForTimeout(400);
    f = await lastDl();
    check(`${fmt}: ${f && f.n} (${info})`, f && head.every((v, i) => f.head[i] === v) && /^40 × 40/.test(info));
  }
  // the whole picture, white background, 50%
  await SF(() => { window.__sketchforge.CMD.exportImage(); const d = document.querySelector('#imgxDlg'); d.querySelector('#imgxFmt').value = 'webp'; d.querySelector('#imgxScale').value = '0.5'; d.querySelector('#imgxBg').value = 'white'; d.querySelector('#imgxTrim').checked = false; d.querySelector('#imgxFmt').onchange(); });
  check('whole picture at 50% = 150 × 100', await SF(() => /^150 × 100/.test(document.querySelector('#imgxDlg .imgxinfo').textContent)));
  await pg.click('#imgxDlg [data-a=ok]'); await pg.waitForTimeout(400);
  f = await lastDl(); check('WebP of the picture: ' + (f && f.n), f && /\.webp$/.test(f.n) && f.head[0] === 82);
  // ticked layers → one file each in a ZIP
  await SF(() => { const S = window.__sketchforge, L = S.state.layers; S.scope('LSEL').clear(); S.scope('LSEL').add(L.find(l => l.name === 'Red').id); S.scope('LSEL').add(L.find(l => l.name === 'Blue').id); S.state.activeId = L.find(l => l.name === 'Red').id; S.CMD.exportLayer(); const d = document.querySelector('#imgxDlg'); d.querySelector('#imgxFmt').value = 'png'; d.querySelector('#imgxTrim').checked = false; d.querySelector('#imgxFmt').onchange(); });
  check('two ticked layers: one file per layer option', await SF(() => !!document.querySelector('#imgxSplit') && document.querySelector('#imgxSplit').checked));
  await pg.click('#imgxDlg [data-a=ok]'); await pg.waitForTimeout(500);
  f = await lastDl(); check('ZIP with the layers: ' + (f && f.n), f && /\.zip$/.test(f.n) && f.head[0] === 80 && f.head[1] === 75);
  check('File menu has Export image', await SF(() => window.__sketchforge.scope('MENUS')[0][1].some(x => Array.isArray(x) && x[1] === 'exportImage')));
  await pg.screenshot({ path: out + '/layer321.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
