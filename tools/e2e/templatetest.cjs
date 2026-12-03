// Starter templates (3.14): the Home screen shows them; each opens a new tab with its layers and a draft Guide layer
// (not exported); the bouncing ball has 13 frames with Shape-tween in-betweens and plays 1–12; the speed-paint
// template turns time-lapse on with the vertical video shape. Pictures: one per template.
const H = require('./harness.cjs');
const fs = require('fs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8919, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  await SF(() => window.__sketchforge.scope("hubOpen('home')")); await pg.waitForTimeout(400);
  check('Home shows 5 starter templates', await SF(() => document.querySelectorAll('#startHub [data-tpl]').length === 5));
  await pg.click('#startHub [data-tpl=bounce]'); await pg.waitForTimeout(500);
  const b = await SF(() => { const S = window.__sketchforge, st = S.state, l = S.activeLayer(); return { n: st.frameCount, out: st.playOut, vec: !!l.vector, keys: l.cels.size, stw: [...l.cels.values()].filter(c => c._stw).length, guide: st.layers.some(x => x.draft), name: st.name, mode: document.body.className }; });
  console.log('     ' + JSON.stringify(b));
  check('bouncing ball: 13 frames, plays 1–12, vector ball with 3 keys + 10 in-betweens, draft guide', b.n === 13 && b.out === 11 && b.vec && b.keys === 13 && b.stw === 10 && b.guide);
  check('no undo steps left from building it, file not marked changed', await SF(() => window.__sketchforge.history.undo.length === 0));
  const pics = [];
  const snap = async name => { pics.push([name, await SF(() => { const S = window.__sketchforge, c = S.compositeFrame(S.state.frame === undefined ? 0 : 3, { all: false }); const k = 300 / Math.max(c.width, c.height), t = document.createElement('canvas'); t.width = c.width * k; t.height = c.height * k; t.getContext('2d').drawImage(c, 0, 0, t.width, t.height); return t.toDataURL(); })]); };
  await SF(() => window.__sketchforge.gotoFrame(3)); await snap('bounce');
  for (const id of ['strip', 'stickers', 'turnaround', 'speedpaint']) {
    await SF(id => window.__sketchforge.CMD['tpl_' + id](), id); await pg.waitForTimeout(400);
    const r = await SF(() => { const st = window.__sketchforge.state; return { w: st.w, h: st.h, layers: st.layers.map(l => (l.draft ? '~' : '') + l.name), tabs: document.querySelectorAll('#tabbar .tab').length }; });
    console.log('     ' + id + ' ' + JSON.stringify(r));
    check(id + ': opened in its own tab', r.tabs >= 2);
    if (id !== 'speedpaint') check(id + ': has a draft guide layer and drawing layers', r.layers.some(n => n.startsWith('~')) && r.layers.length >= 4);
    await SF(() => window.__sketchforge.gotoFrame(0)); await snap(id);
  }
  check('speed paint: 1080×1920, time-lapse on, vertical video', await SF(() => { const S = window.__sketchforge; return S.state.w === 1080 && S.state.h === 1920 && S.TL.on && S.TL.out.shape === 'vertical'; }));
  check('the guide is not in the export', await SF(() => { const S = window.__sketchforge; S.CMD.tpl_stickers(); const c = S.compositeFrame(0), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 4) if (d[i] < 250) return false; return true; }));
  // first start: "What do you want to make?" choices
  for (const [k, name] of [['comic', '4-panel comic'], ['anim', 'Bouncing ball'], ['stickers', 'Sticker sheet'], ['illust', 'My first drawing']]) {
    await SF(k => { if (window.__sketchforge.TUT && window.__sketchforge.TUT.cur) window.__sketchforge.scope('tutEnd && tutEnd()'); window.__sketchforge.scope('makeStart')(k); }, k); await pg.waitForTimeout(400);
    check(`first start choice ${k} opens "${name}"`, (await SF(() => window.__sketchforge.state.name)) === name);
  }
  check('Illustration starts the "first drawing" guide', await SF(() => !!(window.__sketchforge.TUT && window.__sketchforge.TUT.cur)));
  const html = '<body style="background:#333;margin:0">' + pics.map(([n, u]) => `<figure style="display:inline-block;margin:6px;color:#fff;font:12px sans-serif"><img src="${u}"><figcaption>${n}</figcaption></figure>`).join('') + '</body>';
  await pg.setContent(html); await pg.screenshot({ path: out + '/templates.png', fullPage: true });
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
