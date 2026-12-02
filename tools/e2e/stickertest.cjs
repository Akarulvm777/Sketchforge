// Animated stickers (3.13): Export animation › Animated sticker (PNG / WebP): 3 frames, transparent corners,
// 512 px sticker size; Pillow reads the files back (frame count, size, transparency, colour of the dot).
const H = require('./harness.cjs');
const fs = require('fs'), { execFileSync } = require('child_process');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8917, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  await pg.evaluate(() => { const S = window.__sketchforge; S.newDocument(400, 300, 1, 12, false, 'Dot'); S.CMD.layerAdd(); S.scope('setFrameCount(3)');
    for (let f = 0; f < 3; f++) { S.gotoFrame(f); if (f) S.scope('insertKeyframe(true)'); const g = S.activeLayer().cels.get(f).getContext('2d'); g.fillStyle = '#e02020'; g.beginPath(); g.arc(100 + f * 100, 150, 40, 0, 7); g.fill(); }
    S.gotoFrame(0); S.scope('refreshAll()'); S.scope('openExport()'); });
  const fmts = await pg.evaluate(() => [...document.querySelectorAll('#expFormat option')].map(o => o.value));
  check('formats: ' + fmts.join(','), fmts.includes('apng') && fmts.includes('webpanim'));
  const py = (file) => JSON.parse(execFileSync('python3', ['-I', '-c', `import json,sys
from PIL import Image
im=Image.open(sys.argv[1]); n=getattr(im,'n_frames',1); r=[]
for i in range(n):
  im.seek(i); f=im.convert('RGBA'); w,h=f.size; r.append([f.getpixel((0,0))[3], f.getpixel((int(w*(100+i*100)/400),h//2))])
print(json.dumps({'n':n,'size':im.size,'frames':r}))`, file]).toString());
  for (const [fmt, ext] of [['apng', 'png'], ['webpanim', 'webp']]) {
    await pg.selectOption('#expFormat', fmt);
    check(fmt + ': sticker size option shown', await pg.evaluate(() => !document.querySelector('#expStickerRow').hidden && document.querySelector('#expSticker').checked));
    const [dl] = await Promise.all([pg.waitForEvent('download', { timeout: 60000 }), pg.click('#expGo')]);
    const p = out + '/sticker.' + ext; await dl.saveAs(p);
    const r = py(p); console.log('     ' + dl.suggestedFilename() + ' ' + JSON.stringify(r));
    check(fmt + ': 3 frames, 512×384', r.n === 3 && r.size[0] === 512 && r.size[1] === 384);
    check(fmt + ': transparent corner, red dot moving across', r.frames.every(([a, px]) => a === 0 && px[0] > 180 && px[1] < 90 && px[3] > 200));
  }
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
