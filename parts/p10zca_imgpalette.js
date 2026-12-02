/* ---------- Colours from a picture (3.13) ----------
   Colour panel ⋯ › 🖼 Colours from a picture… (or from the drawing): the picture is shrunk to at most 160 px, its
   opaque pixels are grouped into N colours by k-means (paletteFromPixels, pure: deterministic start = k-means++ with a
   fixed random seed, 12 rounds) and the result becomes a new colour set, sorted light → dark within hue groups. */
/* pure: RGBA bytes → up to n hex colours (most used first, then sorted by hue); transparent pixels are skipped */
function paletteFromPixels(data, n = 12) {
  const px = [];
  for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 127) px.push([data[i], data[i + 1], data[i + 2]]);
  if (!px.length) return [];
  let seed = 7; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  // k-means++ start: each new centre far from the others
  const C = [px[Math.floor(rnd() * px.length)].slice()], near = px.map(p => d2(p, C[0]));
  while (C.length < n) {
    let sum = 0; for (const v of near) sum += v;
    if (sum <= 0) break; // fewer different colours than n
    let r = rnd() * sum, i = 0; while (i < px.length - 1 && (r -= near[i]) > 0) i++;
    C.push(px[i].slice()); for (let j = 0; j < px.length; j++) near[j] = Math.min(near[j], d2(px[j], px[i]));
  }
  let count = [];
  for (let round = 0; round < 12; round++) {
    const acc = C.map(() => [0, 0, 0, 0]);
    for (const p of px) { let b = 0, bd = Infinity; for (let k = 0; k < C.length; k++) { const v = d2(p, C[k]); if (v < bd) { bd = v; b = k; } } const a = acc[b]; a[0] += p[0]; a[1] += p[1]; a[2] += p[2]; a[3]++; }
    for (let k = 0; k < C.length; k++) if (acc[k][3]) C[k] = [acc[k][0] / acc[k][3], acc[k][1] / acc[k][3], acc[k][2] / acc[k][3]];
    count = acc.map(a => a[3]);
  }
  const out = [];
  C.map((c, k) => [rgbToHex(...c.map(Math.round)), count[k]]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])
    .forEach(([h]) => { if (!out.includes(h)) out.push(h); });
  const hsv = h => hexToHsv(h);
  return out.sort((a, b) => { const A = hsv(a), B = hsv(b), ga = A.s < 0.12, gb = B.s < 0.12; return ga - gb || (ga ? B.v - A.v : Math.round(A.h / 30) - Math.round(B.h / 30) || B.v - A.v); });
}
/* the pixels of a picture (or canvas), at most 160 px on the longer side */
function paletteSample(src) {
  const w = src.naturalWidth || src.width, h = src.naturalHeight || src.height, k = Math.min(1, 160 / Math.max(w, h, 1));
  const c = makeCanvas(Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))), g = c.getContext('2d');
  g.drawImage(src, 0, 0, c.width, c.height);
  return g.getImageData(0, 0, c.width, c.height).data;
}
function paletteDialog() {
  const d = document.createElement('dialog'); d.className = 'csdlg'; d.id = 'palDlg';
  d.innerHTML = `<form method="dialog"><h5>🖼 Colours from a picture</h5>
    <p class="muted small">Pick a photo or an artwork you like: its main colours become a new colour set.</p>
    <div class="row" style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" data-a="file">Choose a picture…</button><button type="button" data-a="doc">Use my drawing</button></div>
    <img id="palImg" alt="" style="max-width:100%;max-height:180px;margin:8px 0;display:none;border-radius:6px">
    <label style="grid-template-columns:96px 1fr"><span>Colours</span><select id="palN"><option>6</option><option>8</option><option selected>12</option><option>16</option><option>24</option></select></label>
    <div id="palOut" class="swatches" style="display:flex;flex-wrap:wrap;gap:4px;min-height:28px;margin:8px 0"></div>
    <label style="grid-template-columns:96px 1fr"><span>Name</span><input id="palName" type="text" value="From a picture"></label>
    <div class="dialog-actions"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="ok" class="primary" disabled>Make the colour set</button></div></form>`;
  document.body.appendChild(d);
  let src = null, cols = [];
  const run = () => {
    if (!src) return;
    cols = paletteFromPixels(paletteSample(src), +d.querySelector('#palN').value);
    d.querySelector('#palOut').innerHTML = cols.map(c => `<span class="swatch" title="${c}" style="background:${c};width:24px;height:24px;display:inline-block;border-radius:4px"></span>`).join('');
    d.querySelector('[data-a=ok]').disabled = !cols.length;
  };
  const useImage = (url, name) => { const im = d.querySelector('#palImg'); im.onload = () => { src = im; run(); }; im.src = url; im.style.display = ''; d.querySelector('#palName').value = name; };
  d.querySelector('[data-a=file]').onclick = () => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => { const f = inp.files[0]; if (f) useImage(URL.createObjectURL(f), 'From ' + f.name.replace(/\.[^.]+$/, '')); };
    inp.click();
  };
  d.querySelector('[data-a=doc]').onclick = () => useImage(compositeFrame(state.frame, { scale: Math.min(1, 400 / Math.max(state.w, state.h)) }).toDataURL(), 'From ' + (state.name || 'my drawing'));
  d.querySelector('#palN').onchange = run;
  d.querySelector('[data-a=cancel]').onclick = () => d.remove();
  d.querySelector('[data-a=ok]').onclick = () => {
    if (!CSETS) csLoad();
    CSETS.sets.push({ name: (d.querySelector('#palName').value || 'From a picture').trim(), colors: cols.slice() }); CSETS.cur = CSETS.sets.length - 1;
    csSave(); renderColorSets(); d.remove(); toast(cols.length + ' colours added as a new colour set');
  };
  d.showModal();
  d._use = useImage; // tests
  return d;
}
function installImgPalette() {
  CMD.colorsFromImage = paletteDialog;
  const M = MENUS.find(m => m[0] === 'Window') || MENUS.find(m => m[0] === 'View');
  if (M && !M[1].some(x => Array.isArray(x) && x[1] === 'colorsFromImage')) M[1].push(['🖼 Colours from a picture…', 'colorsFromImage']);
}
