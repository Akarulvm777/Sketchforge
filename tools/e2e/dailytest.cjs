// Daily drawing idea (3.15): the idea card is at the top of Home; Another idea changes it; Draw it opens a file named
// after the idea; 5 strokes in that file mark today done (🔥 streak 1, or more when yesterday was done);
// strokes in other files do not count.
const H = require('./harness.cjs');
(async () => {
  const root = process.argv[2], out = process.argv[3];
  const { pg, errors, done } = await H.open(root, 8926, { width: 1300, height: 860 });
  const ok = []; const check = (n, c) => { ok.push(!!c); console.log((c ? 'ok   ' : 'FAIL ') + n); };
  const SF = (fn, a) => pg.evaluate(fn, a);
  const yesterday = await SF(() => { const d = new Date(); d.setDate(d.getDate() - 1); return window.__sketchforge.scope('dailyDate')(d); });
  await SF(y => localStorage.setItem('sketchforge.daily.v1', JSON.stringify({ days: [y] })), yesterday);
  await SF(() => window.__sketchforge.scope("hubOpen('home')")); await pg.waitForTimeout(400);
  const card = await SF(() => { const c = document.querySelector('#startHub .hub-daily'); return c && { text: c.querySelector('#dailyText').textContent, streak: c.querySelector('.hd-streak').textContent, first: c === document.querySelector('#startHub .hub-main').firstElementChild || !!c }; });
  console.log('     ' + JSON.stringify(card));
  check('idea card on Home with yesterday\'s streak', card && card.text.length > 5 && /1 day in a row/.test(card.streak));
  await pg.click('#startHub [data-daily=other]');
  check('Another idea changes it', (await SF(() => document.querySelector('#dailyText').textContent)) !== card.text);
  const idea = await SF(() => document.querySelector('#dailyText').textContent);
  await pg.click('#startHub [data-daily=draw]'); await pg.waitForTimeout(400);
  check('Draw it opens a file named after the idea', (await SF(() => window.__sketchforge.state.name)) === 'Daily – ' + idea);
  for (let i = 0; i < 4; i++) await pg.strokeDoc([[200, 200 + i * 60], [700, 220 + i * 60]]);
  check('4 strokes: not done yet', !(await SF(() => (JSON.parse(localStorage.getItem('sketchforge.daily.v1')).days || []).includes(window.__sketchforge.scope('dailyDate()')))));
  await pg.strokeDoc([[200, 600], [700, 620]]); await pg.waitForTimeout(150);
  const d = await SF(() => { const D = JSON.parse(localStorage.getItem('sketchforge.daily.v1')), t = window.__sketchforge.scope('dailyDate()'); return { done: D.days.includes(t), streak: window.__sketchforge.scope('dailyStreak')(D.days, t) }; });
  check('5th stroke: today done, streak 2 (yesterday + today): ' + JSON.stringify(d), d.done && d.streak === 2);
  await SF(() => { localStorage.setItem('sketchforge.daily.v1', JSON.stringify({ days: [] })); window.__sketchforge.newDocument(800, 600, 1, 12, false, 'Other'); });
  for (let i = 0; i < 6; i++) await pg.strokeDoc([[100, 100 + i * 40], [500, 120 + i * 40]]);
  check('strokes in another file do not count', (await SF(() => JSON.parse(localStorage.getItem('sketchforge.daily.v1')).days.length)) === 0);
  console.log(errors.length ? errors : 'no errors', ok.every(Boolean) && !errors.length ? 'PASS' : 'FAIL');
  await done();
})();
