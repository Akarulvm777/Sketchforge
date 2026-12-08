// 3.19 website: one-click starters (studio.html?start=… opens the app with that file), the download card for your
// device comes first, the tour and help pages load without errors.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const root = path.resolve(process.argv[2] || '.'), out = process.argv[3] || '.';
execSync('node tools/build_site.mjs', { cwd: root });
const dist = path.join(root, 'dist-site');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.mp4': 'video/mp4', '.webp': 'image/webp' };
const srv = http.createServer((q, r) => { let f = path.join(dist, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith('/')) f += 'index.html'; fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8938);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); const ok = []; const errors = [];
  const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const ctx = await b.newContext({ viewport: { width: 1200, height: 800 }, userAgent: 'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36' });
  await ctx.addInitScript(() => { try { for (const [k, v] of [['welcome.v1', 'never'], ['langask.v1', 'never'], ['draftnote.v1', 'off'], ['savepick.v1', 'off']]) localStorage.setItem('sketchforge.' + k, v); } catch (e) {} });
  const pg = await ctx.newPage(); pg.on('pageerror', e => errors.push(String(e)));
  await pg.goto('http://127.0.0.1:8938/index.html'); await pg.waitForTimeout(1200);
  check('8 one-click starters on the home page', (await pg.locator('.startcard').count()) === 8);
  check('the Android card comes first in Download', await pg.evaluate(() => document.querySelector('.dlgrid .dl').dataset.os === 'android' && document.querySelector('.dlgrid .dl').classList.contains('mine')));
  await pg.goto('http://127.0.0.1:8938/studio.html?start=bounce');
  const f = pg.frameLocator('#app');
  let n = 0; for (let i = 0; i < 40 && !n; i++) { await pg.waitForTimeout(300); n = await pg.evaluate(() => { try { const w = document.getElementById('app').contentWindow; return w.__sketchforgeReady && w.__sketchforge.state.layers.length > 2 && w.location.search === '' ? w.__sketchforge.state.layers.length : 0; } catch (e) { return 0; } }); }
  check('studio.html?start=bounce opens the bouncing-ball template (and clears ?start)', n > 2 && await pg.evaluate(() => document.getElementById('app').contentWindow.__sketchforge.scope('state.playOut') > 0));
  await pg.goto('http://127.0.0.1:8938/tour.html'); await pg.waitForTimeout(800);
  check('tour page: clips load', await pg.evaluate(() => [...document.querySelectorAll('video')].length >= 8 && [...document.querySelectorAll('video')].slice(0, 5).every(v => v.readyState >= 1 || v.networkState !== 3)));
  await pg.goto('http://127.0.0.1:8938/help/'); await pg.waitForTimeout(500);
  const hc = await pg.locator('.helptut').count();
  await pg.fill('#hq', 'lasso eraser'); const shown = await pg.evaluate(() => [...document.querySelectorAll('.helptut')].filter(a => !a.hidden).length);
  check('help page: ' + hc + ' entries, search narrows to ' + shown, hc > 100 && shown > 0 && shown < 10);
  await pg.screenshot({ path: out + '/site319.png' });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await b.close(); srv.close();
})();
