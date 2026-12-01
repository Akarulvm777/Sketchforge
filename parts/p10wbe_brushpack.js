/* ---------- Brush pack (3.12) ----------
   15 ready-to-use brushes in their own palette group "Brush pack", in four tabs (Inking, Sketch, Paint, Nature & FX).
   They are ordinary built-in tools: one TOOLDEF entry each with an engine preset (the same keys as BRUSH_KEYS), so
   pressure, the brush editor ("(mine)" copies), Advanced setup, the tool tutorials and Speed check all work with them.
   Textures come from p04 / p10zbi (built lazily by texBaseFor). The two "(mixes)" brushes are direct mixing brushes
   (preset.smudge set → st.direct) with paint, so they pick up and blend the colours under them. */
const BRUSH_PACK = [
  ['Inking', {
    inkliner:   ['Ink liner', 'pen', P(4, 1, 1, 1, false, false, 0.45)],
    comicinker: ['Comic inker', 'pen', P(8, 1, 1, 1, true, false, 0.5, { pMin: 0.15, taperIn: 14, taperRatio: 0.1, taperOut: 18, taperOutRatio: 0.1 })],
    sumi:       ['Sumi ink brush', 'brush', P(20, 0.95, 1, 1, true, false, 0.35, { pMin: 0.05, speed: 0.35, taperIn: 30, taperRatio: 0.2, taperOut: 30, taperOutRatio: 0.15, tex: 'drybrush', texAmt: 0.35 })]
  }],
  ['Sketch', {
    hbpencil:   ['HB pencil', 'pencil', P(3, 0.6, 0.5, 0.85, true, true, 0.08, { aMin: 0.2, tex: 'finenoise', texAmt: 0.6 })],
    softpencil: ['Soft 6B pencil', 'pencil', P(7, 0.5, 0.7, 1, true, true, 0.08, { aMin: 0.15, tex: 'coldpress', texAmt: 0.8 })],
    colpencil:  ['Coloured pencil', 'pencil', P(6, 0.7, 0.65, 1, true, true, 0.08, { aMin: 0.15, tex: 'laid', texAmt: 0.7 })]
  }],
  ['Paint', {
    gouachemix: ['Gouache (mixes)', 'brush', P(34, 0.9, 0.9, 1, true, false, 0.15, { smudge: 0.35, paint: 0.75, paintDensity: 0.9 })],
    oilmix:     ['Oil paint (mixes)', 'brush', P(30, 0.95, 0.95, 1, true, false, 0.15, { smudge: 0.6, paint: 0.55, paintDensity: 0.8 })],
    drybrush:   ['Dry brush', 'brush', P(28, 0.9, 0.9, 1, true, false, 0.2, { nibRatio: 0.6, tex: 'drybrush', texAmt: 0.9 })],
    inkwash:    ['Ink wash', 'brush', P(60, 0.3, 0.25, 0.6, true, true, 0.25, { wet: 0.5, tex: 'granulation', texAmt: 0.4 })]
  }],
  ['Nature & FX', {
    hairfur:    ['Hair & fur', 'pen', P(5, 1, 1, 1, true, false, 0.3, { pMin: 0.1, speed: 0.3, taperIn: 20, taperRatio: 0.1, taperOut: 40, taperOutRatio: 0.05 })],
    foliage:    ['Leaves & foliage', 'sparkle', P(22, 1, 1, 1, false, false, 0, { shape: 'petal', scatter: 1.4, count: 3, jitter: 0.6, hueJit: 0.3, valJit: 0.3 })],
    clouds:     ['Clouds', 'airbrush', P(90, 0.1, 0.15, 1, true, false, 0.2, { scatter: 0.4, count: 2, jitter: 0.5, tex: 'clouds', texAmt: 0.7 })],
    stipple:    ['Stipple dots', 'airbrush', P(6, 1, 1, 1, false, false, 0, { scatter: 4, count: 4, jitter: 0.6 })],
    softglow:   ['Soft glow', 'airbrush', P(40, 0, 0.35, 1, true, false, 0.2, { blendOp: 'lighter' })]
  }]
];
const PACK_TIPS = {
  inkliner: 'An even technical pen: the same width with any pressure, for clean line art and panels.',
  comicinker: 'A comic inking pen: thin start and end, thick in the middle when you press.',
  sumi: 'A pointed ink brush: very thin when light, wide and a little dry when you press, with tapered ends.',
  hbpencil: 'A light HB pencil for rough sketches: faint when light, darker when you press.',
  softpencil: 'A soft, dark 6B pencil with paper grain, for shading.',
  colpencil: 'A coloured pencil on textured paper: layer colours on top of each other.',
  gouachemix: 'Opaque gouache that mixes with the colours under it as you paint.',
  oilmix: 'Thick oil paint that pushes and blends the colours under it.',
  drybrush: 'A dry brush with streaks: good for wood, rough skin, grass and texture.',
  inkwash: 'A soft, watery ink wash with darker edges and granulation, for shadows.',
  hairfur: 'Thin strokes with long tapers, for hair, fur and grass blades.',
  foliage: 'Scatters leaf shapes with slightly different colours: trees and bushes fast.',
  clouds: 'Soft, puffy cloud texture: paint skies and smoke.',
  stipple: 'Scatters small dots for stipple shading.',
  softglow: 'Adds light: a soft glow that brightens what is under it (fire, magic, rim light).'
};
function installBrushPack() {
  const ids = [];
  for (const [, tools] of BRUSH_PACK) for (const id in tools) {
    const [name, ic, preset] = tools[id];
    TOOLDEF[id] = { name, kind: 'brush', icon: ic, preset };
    settings[id] = { ...preset };
    ids.push(id);
  }
  if (typeof TOOL_TIPS === 'object') Object.assign(TOOL_TIPS, PACK_TIPS);
  if (!GROUPS.some(g => g.id === 'pack')) {
    const at = GROUPS.findIndex(g => g.id === 'decor');
    GROUPS.splice(at < 0 ? GROUPS.length : at + 1, 0, { id: 'pack', name: 'Brush pack', key: '', icon: 'brush', subs: ids, tabs: BRUSH_PACK.map(([t, tools]) => [t, Object.keys(tools)]) });
  }
}
