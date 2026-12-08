// 3.18: the symmetry line can be moved (round handle) and turned (diamond handle) anywhere on the page,
// strokes are mirrored around the new line, and the line hides itself when it is not being used.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8934, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  await SF(() => { const S = window.__sketchforge; S.newDocument(800, 600, 12, 1, false, 'Sym'); S.CMD.layerAdd(); S.CMD.symVertical(); S.scope('SYMV.always = false'); });
  const alpha = () => SF(() => window.__sketchforge.scope('symAlpha()'));
  check('line shows right after symmetry is turned on', (await alpha()) === 1);
  await pg.waitForTimeout(3300);
  check('line hides itself when not used', (await alpha()) === 0);
  // hovering the mouse near the line shows it again
  const c0 = await pg.d2c(400, 100); await pg.mouse.move(c0[0] + 3, c0[1]);
  check('mouse near the line shows it', (await alpha()) === 1);
  // drag the centre handle to x = 600
  const h = await SF(() => { const S = window.__sketchforge, r = document.querySelector('#viewport').getBoundingClientRect(), v = S.scope('symHandles()'); return [v.c[0] + r.left, v.c[1] + r.top, v.r[0] + r.left, v.r[1] + r.top]; });
  const to = await pg.d2c(600, 300);
  await pg.mouse.move(h[0], h[1]); await pg.mouse.down(); await pg.mouse.move((h[0] + to[0]) / 2, h[1], { steps: 4 }); await pg.mouse.move(to[0], to[1], { steps: 4 }); await pg.mouse.up();
  const cx = await SF(() => { const a = window.__sketchforge.scope('ruler.sym'); return [(a.x0 + a.x1) / 2, (a.y0 + a.y1) / 2]; });
  check('round handle moves the line off centre: ' + cx.map(Math.round), Math.abs(cx[0] - 600) < 3 && Math.abs(cx[1] - 300) < 3);
  check('dragging the handle did not draw', await SF(() => { const c = window.__sketchforge.activeLayer().cels.get(0); if (!c) return true; const d = c.getContext('2d').getImageData(0, 0, 800, 600).data; for (let i = 3; i < d.length; i += 4) if (d[i]) return false; return true; }));
  // a stroke at x = 500 is mirrored to x = 700
  await pg.strokeDoc([[500, 200], [505, 260]]);
  const ink = await SF(() => { const d = window.__sketchforge.activeLayer().cels.get(0).getContext('2d'); return [d.getImageData(502, 230, 1, 1).data[3], d.getImageData(697, 230, 1, 1).data[3], d.getImageData(298, 230, 1, 1).data[3]]; });
  check('stroke mirrored around the moved line: ' + ink, ink[0] > 0 && ink[1] > 0 && ink[2] === 0);
  // turn it with the diamond: drag it straight down → horizontal-ish becomes vertical; go right → horizontal line
  await SF(() => window.__sketchforge.scope('symReveal()'));
  const h2 = await SF(() => { const S = window.__sketchforge, r = document.querySelector('#viewport').getBoundingClientRect(), v = S.scope('symHandles()'); return [v.r[0] + r.left, v.r[1] + r.top, v.c[0] + r.left, v.c[1] + r.top]; });
  await pg.mouse.move(h2[0], h2[1]); await pg.mouse.down(); await pg.mouse.move(h2[2] + 60, h2[3] + 30, { steps: 4 }); await pg.mouse.move(h2[2] + 80, h2[3], { steps: 4 }); await pg.mouse.up();
  const th = await SF(() => { const a = window.__sketchforge.scope('ruler.sym'); return Math.atan2(a.y1 - a.y0, a.x1 - a.x0) * 180 / Math.PI; });
  check('diamond turns the line (now horizontal): ' + Math.round(th), Math.abs(th) < 3 || Math.abs(Math.abs(th) - 180) < 3);
  // popup has the "Always show the line" option
  await pg.mouse.move(5, 5);
  await pg.click('#symBtn .caret');
  check('popup explains and has Always show the line', await SF(() => !!document.querySelector('#symPop #symAlways') && /round dot/.test(document.querySelector('#symPop').textContent)));
  await pg.click('#symPop #symAlways'); await pg.click('#symBtn .caret');
  await pg.waitForTimeout(3300);
  check('Always show keeps the line visible', (await alpha()) === 1);
  await pg.screenshot({ path: out + '/symmove.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
