// Tutorials "New in 3.x" (3.15): 12 tutorials in their own group, each in the Help menu; every step can be shown
// (the tour opens each step) and every "Show me" runs without a JS error.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8927, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  const ids = await SF(() => window.__sketchforge.TUTORIALS.filter(t => t.cat === 'New in 3.x').map(t => t.id));
  check('16 tutorials in "New in 3.x": ' + ids.join(' '), ids.length === 16);
  check('each in the Help menu', await SF(ids => ids.every(id => window.__sketchforge.MENUS.find(m => m[0] === 'Help')[1].some(x => Array.isArray(x) && x[1] === 'tut_' + id)), ids));
  for (const id of ids) {
    const n = await SF(id => window.__sketchforge.TUTORIALS.find(t => t.id === id).steps.length, id);
    const e0 = errors.length;
    for (let i = 0; i < n; i++) {
      await SF(([id, i]) => { const S = window.__sketchforge; document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch (e) { } }); S.scope(`tutStart(${JSON.stringify(id)}); TUT.i = ${i}; tutShow && tutShow()`); }, [id, i]);
      await pg.waitForTimeout(120);
      const demo = await SF(([id, i]) => { const st = window.__sketchforge.TUTORIALS.find(t => t.id === id).steps[i]; if (!st.demo) return null; st.demo[1](); return st.demo[0]; }, [id, i]);
      if (demo) await pg.waitForTimeout(id === 'n_poses' ? 3500 : 400);
    }
    await SF(() => { const S = window.__sketchforge; document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch (e) { } }); S.scope('tutEnd()'); });
    check(`${id}: ${n} steps and their Show me run without errors`, errors.length === e0);
  }
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
