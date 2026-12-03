/* ---------- Daily drawing idea + streak (3.15, Home screen) ----------
   A new idea every day, the same for everyone on that date (dailyPrompt, pure: subject + twist chosen from the date),
   at the top of Home. "✏️ Draw it" opens a new file named after the idea; drawing 5 strokes in it marks the day done
   (endStroke wrapped, only for that file: DOCS.cur.daily = the date). 🔥 streak = days done in a row up to today
   (dailyStreak, pure; yesterday still counts while today is not done yet). "🎲 Another idea" shows another one for
   today; "Share" opens the website's Shared page. Kept in prefs daily.v1 = { days: ['YYYY-MM-DD'…], n: strokes today }. */
const DAILY_SUBJECTS = ['a cat', 'a dragon', 'your favourite food', 'a robot', 'a tiny house', 'a fox', 'a wizard', 'a whale', 'a mushroom village', 'a knight', 'a teapot',
  'a frog', 'a lighthouse', 'a ghost', 'a bunny', 'a spaceship', 'a mermaid', 'a tree', 'a bakery', 'a dinosaur', 'an owl', 'a superhero', 'a bee', 'a city at night',
  'a sneaker', 'a jellyfish', 'a vampire', 'a cactus', 'a bicycle', 'a penguin', 'a castle', 'a snail', 'a pirate', 'a cloud', 'a monster', 'a train', 'a deer',
  'your pet (real or dream)', 'a self-portrait', 'a witch', 'an octopus', 'a sandwich', 'a samurai', 'a hamster', 'a flower shop', 'an astronaut', 'a crow'];
const DAILY_TWISTS = ['wearing a hat', 'made of candy', 'in the rain', 'as a monster', 'in pixel art', 'at sunset', 'in only 3 colours', 'from above', 'very tiny', 'very old',
  'on holiday', 'in space', 'underwater', 'as a sticker', 'in a manga panel', 'with no outlines', 'that is sleepy', 'in a snow storm', 'made of glass', 'as a plant',
  'in the future', 'in a magic forest', 'having a bad day', 'as a cute mascot', 'in one continuous line', 'glowing in the dark', 'in watercolour', 'with a friend',
  'in a tiny world', 'as a robot', 'dancing', 'in 10 minutes', 'upside down', 'as a villain', 'in black and white', 'eating breakfast', 'with wings'];
const dailyDate = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/* pure: the idea for a date ('YYYY-MM-DD'); extra = 1, 2… for "another idea" */
function dailyPrompt(date, extra = 0) {
  let h = 2166136261; for (const ch of date + '#' + extra) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  const s = DAILY_SUBJECTS[h % DAILY_SUBJECTS.length], t = DAILY_TWISTS[(h >>> 11) % DAILY_TWISTS.length];
  return s[0].toUpperCase() + s.slice(1) + ' ' + t;
}
/* pure: days done in a row ending today (or yesterday, while today is still open) */
function dailyStreak(days, today) {
  const set = new Set(days), d = new Date(today + 'T12:00:00');
  if (!set.has(today)) d.setDate(d.getDate() - 1);
  let n = 0; while (set.has(dailyDate(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const DAILY = { extra: 0 };
const dailyData = () => { const o = prefs.json('daily.v1', null) || {}; return { days: Array.isArray(o.days) ? o.days : [], n: o.n || 0, on: o.on || '' }; };
function dailyCard() {
  const today = dailyDate(), D = dailyData(), done = D.days.includes(today), streak = dailyStreak(D.days, today);
  return `<div class="hub-daily"><div class="hd-main"><small>🎯 Today's drawing idea</small><b id="dailyText">${escHtml(dailyPrompt(today, DAILY.extra))}</b>
    <span class="hd-streak">${streak ? `🔥 ${streak} day${streak > 1 ? 's' : ''} in a row` : 'Draw today to start a 🔥 streak'}${done ? ' · ✓ done today' : ''}</span></div>
    <div class="hd-btns"><button type="button" data-daily="draw" class="primary">✏️ Draw it</button><button type="button" data-daily="other">🎲 Another idea</button><button type="button" data-daily="share">Share</button></div></div>`;
}
function dailyWire(root) {
  root.querySelectorAll('[data-daily]').forEach(b => b.onclick = () => {
    const a = b.dataset.daily;
    if (a === 'other') { DAILY.extra++; const t = root.querySelector('#dailyText'); if (t) t.textContent = dailyPrompt(dailyDate(), DAILY.extra); return; }
    if (a === 'share') { window.open(typeof hubSiteLink === 'function' ? hubSiteLink('shared.html') : 'https://akarulvm777.github.io/Sketchforge/shared.html', '_blank', 'noopener'); return; }
    const idea = dailyPrompt(dailyDate(), DAILY.extra);
    if (typeof hubClose === 'function') hubClose();
    newDocument(1600, 1600, 1, 12, false, 'Daily – ' + idea);
    if (DOCS.cur) DOCS.cur.daily = dailyDate();
    toast('Today: ' + idea + '. Draw 5 strokes to keep your 🔥 streak.', 5000);
  });
}
function installDaily() {
  const es0 = endStroke; endStroke = function (cancel) {
    const was = stroke; const out = es0.apply(this, arguments);
    if (was && !cancel && typeof DOCS !== 'undefined' && DOCS.cur && DOCS.cur.daily === dailyDate()) {
      const today = dailyDate(), D = dailyData();
      if (!D.days.includes(today)) {
        D.n = D.on === today ? D.n + 1 : 1; D.on = today;
        if (D.n >= 5) { D.days.push(today); D.days = D.days.slice(-400); toast(`🔥 ${dailyStreak(D.days, today)} day streak! Come back tomorrow for a new idea.`, 4000); }
        prefs.setJson('daily.v1', D);
      }
    }
    return out;
  };
  CMD.dailyIdea = () => { if (typeof hubOpen === 'function') hubOpen('home'); };
}
