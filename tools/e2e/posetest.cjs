// 3D pose library (3.14): grouped pose buttons (30 poses), a pose moves the joints, ⇋ Mirror swaps left and right,
// ＋ Save my pose keeps the pose (prefs poses.v1) and shows it under My poses; ✕ deletes it.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8923, { width: 1300, height: 900 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const E = (f, a) => pg.evaluate(f, a);
  await E(() => window.__sketchforge.CMD.show3d()); await pg.waitForTimeout(4000);
  const info = await E(() => ({ btn: document.querySelectorAll('#m3dPoses button').length, groups: [...document.querySelectorAll('#m3dPoses .posegrp')].map(g => g.textContent) }));
  check('pose buttons in groups: ' + info.groups.join(', '), info.btn >= 32 && info.groups.includes('Action') && info.groups.includes('Manga'));
  const arm = s => E(s => { const M3 = window.__sketchforge.M3, e = new M3.T.Euler().setFromQuaternion(M3.joints['arm' + s].quaternion, 'YXZ'); return Math.round(e.z * 57.3); }, s);
  await pg.click('#m3dPoses button:text-is("Wave")'); await pg.waitForTimeout(150);
  const wr = await arm('R'), wl = await arm('L');
  check(`Wave raises the right arm (${wr}°), left stays down (${wl}°)`, wr < -120 && Math.abs(wl) < 20);
  await pg.click('#m3dPoses button:text("Mirror pose")'); await pg.waitForTimeout(150);
  const ml = await arm('L'), mr = await arm('R');
  check(`Mirror: now the left arm is up (${ml}°)`, ml > 120 && Math.abs(mr) < 20);
  pg.once('dialog', d => d.accept('Left wave'));
  await pg.click('#m3dPoses button:text("Save my pose")'); await pg.waitForTimeout(200);
  check('saved pose listed under My poses', await E(() => [...document.querySelectorAll('#m3dPoses .posegrp')].some(g => g.textContent === 'My poses') && !!JSON.parse(localStorage.getItem('sketchforge.poses.v1'))['Left wave']));
  await pg.click('#m3dPoses button:text-is("Stand")'); await pg.waitForTimeout(150);
  await pg.click('#m3dPoses button:text-is("Left wave")'); await pg.waitForTimeout(150);
  check('the saved pose comes back', (await arm('L')) > 120);
  await pg.click('#m3dPoses .posedel'); await pg.waitForTimeout(150);
  check('✕ deletes it', await E(() => !document.querySelector('#m3dPoses button') || ![...document.querySelectorAll('#m3dPoses button')].some(b => b.textContent === 'Left wave')));
  await pg.click('#m3dPoses button:text-is("Punch")'); await pg.waitForTimeout(150);
  check('one-hand poses: Punch makes fists', await E(() => (window.__sketchforge.M3.curl.indexR || 0) > 60));
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
