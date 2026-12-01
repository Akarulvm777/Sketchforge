// Brush pack (3.12): the "Brush pack" palette group with its 4 tabs; every pack brush draws (changes pixels),
// the two "(mixes)" brushes pick up the colour under them, Soft glow brightens a dark area, no JS errors.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8911, { width: 1300, height: 900 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const ids = await pg.evaluate(() => { const SF = window.__sketchforge, g = SF.GROUPS.find(x => x.id === 'pack'); return g ? g.subs : []; });
  check('Brush pack group with 15 brushes: ' + ids.join(' '), ids.length === 15);
  check('4 tabs', await pg.evaluate(() => window.__sketchforge.GROUPS.find(x => x.id === 'pack').tabs.map(t => t[0]).join('|') === 'Inking|Sketch|Paint|Nature & FX'));
  check('every pack brush has a tutorial tip', await pg.evaluate(ids => ids.every(id => window.__sketchforge.scope('TOOL_TIPS')[id]), ids));
  // page: left half white, right half = red / blue bands (mixing) and a dark band (glow)
  await pg.evaluate(() => {
    const SF = window.__sketchforge; SF.newDocument(1000, 1200, 1, 12, false, 'Pack'); SF.CMD.layerAdd();
    const g = SF.activeLayer().cels.get(0).getContext('2d');
    g.fillStyle = '#d02020'; g.fillRect(500, 0, 250, 1200); g.fillStyle = '#2040d0'; g.fillRect(750, 0, 250, 1200);
    g.fillStyle = '#101018'; g.fillRect(0, 1120, 1000, 80); SF.refreshStage && SF.refreshStage();
  });
  const sum = (x0, y0, w, h) => pg.evaluate(([x0, y0, w, h]) => { const d = window.__sketchforge.activeLayer().cels.get(0).getContext('2d').getImageData(x0, y0, w, h).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2] + d[i + 3]; return s; }, [x0, y0, w, h]);
  let y = 40;
  for (const id of ids) {
    const mix = /mix/.test(id), glow = id === 'softglow';
    const yy = glow ? 1160 : y, x0 = mix ? 560 : 40, x1 = mix ? 940 : 440;
    await pg.evaluate(t => { const SF = window.__sketchforge; SF.selectTool(t); SF.setColor(t === 'softglow' ? '#ffcc33' : /mix/.test(t) ? '#ffffff' : '#202020'); }, id);
    const before = await sum(x0 - 10, yy - 35, x1 - x0 + 20, 70);
    await pg.strokeDoc([[x0, yy], [x0 + (x1 - x0) * 0.3, yy - 15], [x0 + (x1 - x0) * 0.65, yy + 15], [x1, yy]]);
    await pg.waitForTimeout(250);
    const after = await sum(x0 - 10, yy - 35, x1 - x0 + 20, 70);
    check(`${id} draws (${before} -> ${after})`, after !== before);
    if (glow) check('Soft glow brightens the dark band', after > before);
    if (mix) { const m = await pg.evaluate(yy => { const d = window.__sketchforge.activeLayer().cels.get(0).getContext('2d').getImageData(770, yy - 6, 40, 12).data; let r = 0, g = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; } const n = d.length / 4; return [r / n, g / n, b / n].map(Math.round); }, yy);
      check(`${id} mixes white paint with the blue under it (not pure white, not pure blue): rgb ${m}`, m[2] - m[0] > 15 && m[0] > 120); }
    y += 72;
  }
  await pg.evaluate(() => { const SF = window.__sketchforge; SF.selectTool('inkliner'); });
  await pg.screenshot({ path: out + '/brushpack.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
