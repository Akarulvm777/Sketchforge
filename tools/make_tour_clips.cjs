// Records the short looping clips of the website's feature tour (site/tour.html) from the real app (Playwright + ffmpeg).
//   node tools/make_tour_clips.cjs [clip id…]      → site/assets/tour/<id>.mp4  (all clips when no id is given)
// Each clip sets up a small drawing, then moves a visible cursor like a person would.
const H = require('./e2e/harness.cjs');
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUTDIR = path.join(ROOT, 'site/assets/tour');
const W = 960, Hh = 600;

// a simple character to work on: head, body, arms (one layer)
const FIGURE = `(() => { const S = window.__sketchforge; S.newDocument(700, 520, 12, 1, false, 'Tour'); S.CMD.layerAdd();
  const g = S.activeLayer().cels.get(0).getContext('2d'); g.lineWidth = 6; g.strokeStyle = '#222'; g.lineCap = 'round';
  g.fillStyle = '#f2c9a0'; g.beginPath(); g.arc(350, 130, 60, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#4f7fd8'; g.beginPath(); g.roundRect(290, 205, 120, 160, 24); g.fill(); g.stroke();
  g.fillStyle = '#e46a5a'; g.beginPath(); g.roundRect(180, 220, 95, 34, 16); g.fill(); g.stroke(); g.beginPath(); g.roundRect(425, 220, 95, 34, 16); g.fill(); g.stroke();
  g.fillStyle = '#2d2d2d'; g.beginPath(); g.arc(330, 125, 7, 0, 7); g.arc(372, 125, 7, 0, 7); g.fill();
  g.fillStyle = '#6a4a9a'; g.fillRect(300, 380, 40, 90); g.strokeRect(300, 380, 40, 90); g.fillRect(360, 380, 40, 90); g.strokeRect(360, 380, 40, 90);
  S.scope('refreshStage(); fit()'); })()`;

const CLIPS = {
  separate: async (p, a) => {
    await p.evaluate(FIGURE); await a.wait(600);
    await p.evaluate(() => window.__sketchforge.CMD.sepPartTool()); await a.wait(900);
    await a.clickDoc(350, 100); await a.wait(1200);
    await a.press('#selBar [data-a=seplayer]'); await a.wait(1000);
    await p.evaluate(() => window.__sketchforge.scope("selectGroup('move'); selectTool('move')")); await a.wait(500);
    await a.dragDoc([[350, 110], [380, 70], [470, 60]]); await a.wait(1500);
  },
  recolour: async (p, a) => {
    await p.evaluate(FIGURE); await a.wait(600);
    await p.evaluate(() => window.__sketchforge.scope("selectGroup('fill'); selectTool('fillpart')")); await a.wait(700);
    for (const [c, x, y] of [['#3aa66b', 350, 300], ['#f0b429', 220, 237], ['#f0b429', 470, 237], ['#c94f8a', 320, 430]]) {
      await p.evaluate(c => window.__sketchforge.scope(`setColor('${c}')`), c); await a.wait(300); await a.clickDoc(x, y); await a.wait(900);
    }
    await a.wait(800);
  },
  lassoeraser: async (p, a) => {
    await p.evaluate(FIGURE); await a.wait(600);
    await p.evaluate(() => window.__sketchforge.scope("selectGroup('eraser'); selectTool('eraselasso')")); await a.wait(700);
    await a.dragDoc([[410, 200], [540, 190], [545, 280], [420, 280], [410, 200]], 14); await a.wait(1500);
  },
  symmetry: async (p, a) => {
    await p.evaluate(() => { const S = window.__sketchforge; S.newDocument(700, 520, 12, 1, false, 'Tour'); S.CMD.layerAdd(); S.CMD.symVertical(); S.scope('SYMV.always = true; refreshStage(); fit()'); }); await a.wait(800);
    const h = await p.evaluate(() => { const r = document.querySelector('#viewport').getBoundingClientRect(), v = window.__sketchforge.scope('symHandles()'); return [v.c[0] + r.left, v.c[1] + r.top]; });
    const to = await a.d2c(470, 260); await a.drag([h, [(h[0] + to[0]) / 2, h[1]], to]); await a.wait(600);
    await p.evaluate(() => window.__sketchforge.scope("selectGroup('pen'); setColor('#3366cc')")); 
    await a.dragDoc([[400, 120], [380, 200], [400, 300], [440, 360]], 10); await a.dragDoc([[420, 150], [360, 170]], 6); await a.wait(1500);
  },
  liquify: async (p, a) => {
    await p.evaluate(FIGURE); await a.wait(600);
    await p.evaluate(() => window.__sketchforge.scope("selectTool('liquify'); liq.mode = 'push'; liq.strength = 70; liq.size = 120")); await a.wait(600);
    await a.dragDoc([[350, 160], [350, 110]], 14); await a.wait(400);
    await p.evaluate(() => window.__sketchforge.scope("liq.mode = 'twirl'")); await a.dragDoc([[470, 237], [474, 240], [470, 243], [466, 238], [470, 236]], 16); await a.wait(400);
    await p.evaluate(() => window.__sketchforge.scope("liq.mode = 'restore'; refreshProps()")); await a.wait(600);
    await a.dragDoc([[300, 130], [400, 130], [300, 120], [400, 110]], 16); await a.wait(1400);
  }
};

(async () => {
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(CLIPS);
  fs.mkdirSync(OUTDIR, { recursive: true });
  const { ctx, done } = await H.open(ROOT, 8822, { width: W, height: Hh });
  for (const id of ids) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sftour-'));
    const vctx = await ctx.browser().newContext({ viewport: { width: W, height: Hh }, recordVideo: { dir: tmp, size: { width: W, height: Hh } } });
    await vctx.addInitScript(() => { try { for (const [k, v] of [['tutorials.v1', '{"seen":true}'], ['animintro.v1', 'never'], ['lastver', '99.0.0'], ['welcome.v1', 'never'], ['savepick.v1', 'off'], ['langask.v1', 'never'], ['draftnote.v1', 'off'], ['start.v1', 'off']]) localStorage.setItem('sketchforge.' + k, v); } catch (e) {} });
    const p = await vctx.newPage(), t0 = Date.now();
    await p.goto('http://127.0.0.1:8822/index.html'); await p.waitForFunction(() => window.__sketchforgeReady); await p.waitForTimeout(1200);
    await p.addStyleTag({ content: `#vcur{position:fixed;z-index:999999;width:22px;height:22px;pointer-events:none}
      #vcur:before{content:'';position:absolute;left:0;top:0;border-style:solid;border-width:0 0 20px 12px;border-color:transparent transparent transparent #fff;filter:drop-shadow(0 1px 2px #000);transform:rotate(-20deg)}
      #vcur.down{transform:scale(.8)}` });
    await p.evaluate(() => { const c = document.createElement('div'); c.id = 'vcur'; document.body.appendChild(c);
      addEventListener('mousemove', e => { c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
      addEventListener('mousedown', () => c.classList.add('down'), true); addEventListener('mouseup', () => c.classList.remove('down'), true); });
    const d2c = (x, y) => p.evaluate(([x, y]) => { const v = window.__sketchforge.view, r = document.querySelector('#viewport').getBoundingClientRect(); const s = window.__sketchforge.scope(`docToScreen(${x}, ${y})`); return [s[0] + r.left, s[1] + r.top]; }, [x, y]);
    const a = {
      d2c, wait: ms => p.waitForTimeout(ms),
      drag: async (pts, steps = 10) => { await p.mouse.move(pts[0][0], pts[0][1], { steps: 12 }); await p.waitForTimeout(200); await p.mouse.down(); for (const q of pts.slice(1)) await p.mouse.move(q[0], q[1], { steps }); await p.mouse.up(); },
      dragDoc: async (pts, steps) => { const c = []; for (const [x, y] of pts) c.push(await d2c(x, y)); await a.drag(c, steps); },
      clickDoc: async (x, y) => { const c = await d2c(x, y); await p.mouse.move(c[0], c[1], { steps: 14 }); await p.waitForTimeout(200); await p.mouse.down(); await p.waitForTimeout(80); await p.mouse.up(); },
      press: async sel => { const b = await p.locator(sel).first().boundingBox(); if (!b) return; await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 14 }); await p.waitForTimeout(250); await p.mouse.down(); await p.waitForTimeout(80); await p.mouse.up(); }
    };
    const start = (Date.now() - t0) / 1000;
    await CLIPS[id](p, a);
    const vid = await p.video().path(); await vctx.close();
    const out = path.join(OUTDIR, id + '.mp4');
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(start + 0.4), '-i', vid, '-vf', 'fps=24,scale=720:-2', '-c:v', 'libx264', '-preset', 'slow', '-crf', '30', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out]);
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log('wrote', path.relative(ROOT, out), Math.round(fs.statSync(out).size / 1024) + ' KB');
  }
  await done();
})();
