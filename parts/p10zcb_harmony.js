/* ---------- Colour harmony (3.15, Colour panel) ----------
   A row under the colour wheel: pick a rule (Complementary, Analogous, Triad, Split, Square, Shades, Warm & cool)
   and it shows 5 colours that go with the main colour (harmonyColors, pure: hue turns on the HSV wheel, low-saturation
   greys get a little saturation so the rule still shows). Tap one to use it, ＋ adds all 5 to the current colour set.
   The row follows every colour change (setColor wrapped; drawing is never touched). Rule kept in prefs harmony.v1. */
const HARMONY_RULES = [['comp', 'Complementary'], ['analog', 'Analogous'], ['triad', 'Triad'], ['split', 'Split complementary'], ['square', 'Square'], ['shades', 'Shades'], ['warmcool', 'Warm & cool']];
/* pure: 5 hex colours that go with `hex` under `rule` (the first is always the colour itself) */
function harmonyColors(hex, rule) {
  const { h, s, v } = hexToHsv(hex), S = Math.max(s, 0.35), V = Math.max(v, 0.35);
  const at = (dh, ds = 0, dv = 0, sat = S) => hsvToHex(((h + dh) % 360 + 360) % 360, clamp(sat + ds, 0, 1), clamp(V + dv, 0, 1));
  switch (rule) {
    case 'comp': return [hex, at(180), at(180, -0.25, 0.15), at(0, -0.3, 0.2), at(180, 0, -0.25)];
    case 'analog': return [hex, at(-30), at(30), at(-60), at(60)];
    case 'triad': return [hex, at(120), at(240), at(120, -0.25, 0.15), at(240, -0.25, 0.15)];
    case 'split': return [hex, at(150), at(210), at(150, -0.25, 0.15), at(210, -0.25, 0.15)];
    case 'square': return [hex, at(90), at(180), at(270), at(180, -0.3, 0.2)];
    case 'shades': return [hex, hsvToHex(h, s, clamp(v * 0.35, 0, 1)), hsvToHex(h, s, clamp(v * 0.65, 0, 1)), hsvToHex(h, s * 0.6, clamp(v + (1 - v) * 0.45, 0, 1)), hsvToHex(h, s * 0.3, clamp(v + (1 - v) * 0.8, 0, 1))];
    case 'warmcool': return [hex, at(20, 0.05, 0.08), at(40, 0, 0.12), at(-20, 0, -0.1), at(-40, -0.05, -0.18)];
  }
  return [hex];
}
const HARM = { rule: 'comp' };
function harmonyRender() {
  const row = $('#harmRow'); if (!row) return;
  const box = row.querySelector('.harmsw'); box.innerHTML = '';
  for (const c of harmonyColors(state.color, HARM.rule)) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'swatch'; b.style.background = c; b.title = c;
    b.onclick = () => setColor(c); box.appendChild(b);
  }
}
function installHarmony() {
  HARM.rule = prefs.get('harmony.v1', 'comp');
  const bar = document.querySelector('.csbar'); if (!bar || $('#harmRow')) return;
  bar.insertAdjacentHTML('beforebegin', `<div id="harmRow" class="harmrow"><div class="cshead"><span>Colours that match</span>
    <select id="harmRule" aria-label="Colour harmony">${HARMONY_RULES.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
    <button type="button" id="harmAdd" title="Add these 5 colours to the colour set">＋</button></div><div class="harmsw swatches"></div></div>`);
  $('#harmRule').value = HARM.rule;
  $('#harmRule').onchange = e => { HARM.rule = e.target.value; prefs.set('harmony.v1', HARM.rule); harmonyRender(); };
  $('#harmAdd').onclick = () => { if (typeof csSet !== 'function') return; const s = csSet(); for (const c of harmonyColors(state.color, HARM.rule)) if (!s.colors.includes(c)) s.colors.push(c); csSave(); renderColorSets(); toast('5 matching colours added to "' + s.name + '"'); };
  const sc0 = setColor; setColor = function () { const out = sc0.apply(this, arguments); harmonyRender(); return out; };
  harmonyRender();
}
