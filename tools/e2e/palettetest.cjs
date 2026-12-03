// Colours from a picture (3.13): the colour panel ⋯ and the Window menu open the dialog; "Use my drawing" finds the
// drawing's colours (red, blue, white paper) and OK makes a new colour set that becomes the current one.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8915, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  await pg.evaluate(() => { const S = window.__sketchforge; S.newDocument(400, 300, 1, 12, false, 'Pal'); S.CMD.layerAdd();
    const g = S.activeLayer().cels.get(0).getContext('2d'); g.fillStyle = '#e02020'; g.fillRect(0, 0, 150, 300); g.fillStyle = '#2040e0'; g.fillRect(250, 0, 150, 300); S.scope('refreshStage()'); });
  check('menu entry', await pg.evaluate(() => window.__sketchforge.MENUS.some(m => m[1].some(x => Array.isArray(x) && x[1] === 'colorsFromImage'))));
  await pg.evaluate(() => window.__sketchforge.CMD.colorsFromImage());
  await pg.click('#palDlg [data-a=doc]');
  await pg.waitForFunction(() => document.querySelectorAll('#palOut .swatch').length > 0, null, { timeout: 5000 });
  await pg.selectOption('#palN', '6');
  const cols = await pg.evaluate(() => [...document.querySelectorAll('#palOut .swatch')].map(s => s.title));
  console.log('     ' + cols.join(' '));
  const near = (h, r, g, b) => { const n = parseInt(h.slice(1), 16); return Math.abs((n >> 16 & 255) - r) + Math.abs((n >> 8 & 255) - g) + Math.abs((n & 255) - b) < 40; };
  check('finds red, blue and white', cols.some(h => near(h, 224, 32, 32)) && cols.some(h => near(h, 32, 64, 224)) && cols.some(h => near(h, 255, 255, 255)));
  const n0 = await pg.evaluate(() => window.__sketchforge.scope('CSETS.sets.length'));
  await pg.click('#palDlg [data-a=ok]'); await pg.waitForTimeout(200);
  const r = await pg.evaluate(() => window.__sketchforge.scope('[CSETS.sets.length, CSETS.cur, CSETS.sets[CSETS.cur].name, CSETS.sets[CSETS.cur].colors.length]'));
  check('new colour set made and chosen: ' + r, r[0] === n0 + 1 && r[1] === n0 && /Pal/.test(r[2]) && r[3] === cols.length);
  check('its swatches are shown in the colour panel', await pg.evaluate(n => document.querySelectorAll('#swatches .swatch').length === n, r[3]));
  // colour harmony (3.15): 5 matching colours follow the main colour; tap = use it; ＋ = add them to the set
  await pg.evaluate(() => window.__sketchforge.setColor('#ff0000'));
  const hc = await pg.evaluate(() => [...document.querySelectorAll('#harmRow .swatch')].map(b => b.title));
  check('harmony row: 5 colours, red first, its complement cyan: ' + hc.join(' '), hc.length === 5 && hc[0] === '#ff0000' && hc[1] === '#00ffff');
  await pg.selectOption('#harmRule', 'triad');
  check('triad rule', (await pg.evaluate(() => document.querySelectorAll('#harmRow .swatch')[1].title)) === '#00ff00');
  await pg.evaluate(() => document.querySelectorAll('#harmRow .swatch')[2].click());
  check('tap a matching colour: it becomes the main colour', (await pg.evaluate(() => window.__sketchforge.state.color)) === '#0000ff');
  const before = await pg.evaluate(() => window.__sketchforge.scope('csSet().colors.length'));
  await pg.click('#harmAdd');
  check('＋ adds the matching colours to the colour set', (await pg.evaluate(() => window.__sketchforge.scope('csSet().colors.length'))) > before);
  check('rule remembered', await pg.evaluate(() => localStorage.getItem('sketchforge.harmony.v1') === 'triad'));
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
