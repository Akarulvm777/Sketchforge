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
/* ---------- Brush pack 2 (3.17) ----------
   12 more built-in brushes in their own group "Brush pack 2" (after Brush pack), tabs Watercolour / Ink & marker /
   Texture. Same mechanism as BRUSH_PACK (engine presets only, textures of p04 / p10zbi). */
const BRUSH_PACK2 = [
  ['Watercolour', {
    p2wcflat:     ['Flat wash', 'brush', P(70, 0.3, 0.3, 0.7, false, true, 0.25, { tex: 'coldpress', texAmt: 0.55, wet: 0.7 })],
    p2wcround:    ['Round watercolour', 'brush', P(28, 0.5, 0.35, 0.8, true, true, 0.2, { tex: 'coldpress', texAmt: 0.6, wet: 0.65, taperIn: 10, taperOut: 20 })],
    p2wcbloom:    ['Wet bloom', 'airbrush', P(80, 0.05, 0.18, 0.7, true, false, 0.25, { wet: 0.9, tex: 'granulation', texAmt: 0.5, scatter: 0.3, count: 2, jitter: 0.4 })],
    p2wcsplatter: ['Splatter', 'sparkle', P(14, 0.9, 0.9, 0.9, false, false, 0, { shape: 'soft', scatter: 3.5, count: 3, jitter: 0.9, valJit: 0.2 })]
  }],
  ['Ink & marker', {
    p2brushpen:   ['Brush pen', 'pen', P(10, 1, 1, 1, true, false, 0.4, { pMin: 0.08, taperIn: 16, taperRatio: 0.1, taperOut: 24, taperOutRatio: 0.05 })],
    p2marker:     ['Alcohol marker', 'pen', P(18, 0.85, 0.5, 0.55, false, false, 0.2, { nibRatio: 0.55, nibAngle: 35, blendOp: 'multiply' })],
    p2fineliner:  ['Fine liner 0.1', 'pen', P(2, 1, 1, 1, false, false, 0.5)],
    p2dippen:     ['Dip pen (G nib)', 'pen', P(6, 1, 1, 1, true, false, 0.45, { pMin: 0.03, speed: 0.2, taperIn: 8, taperRatio: 0.05, taperOut: 12, taperOutRatio: 0.05 })]
  }],
  ['Texture', {
    p2charcoal2:  ['Charcoal stick', 'pencil', P(22, 0.6, 0.7, 1, true, true, 0.1, { tex: 'charcoal', texAmt: 0.85, nibRatio: 0.5, nibAngle: 60 })],
    p2pastel:     ['Soft pastel', 'pencil', P(26, 0.55, 0.6, 1, true, true, 0.1, { tex: 'kraft', texAmt: 0.85 })],
    p2crayon:     ['Wax crayon', 'pencil', P(14, 0.7, 0.8, 1, true, false, 0.1, { tex: 'rough', texAmt: 0.9 })],
    p2spray:      ['Spray paint', 'airbrush', P(60, 0.2, 0.2, 1, true, false, 0.15, { scatter: 0.9, count: 6, jitter: 0.3, tex: 'sand', texAmt: 0.5 })]
  }]
];
Object.assign(PACK_TIPS, {
  p2wcflat: 'A wide, even watercolour wash with soft darker edges: skies and backgrounds.',
  p2wcround: 'A round watercolour brush on cold-press paper: thin when light, wide when you press.',
  p2wcbloom: 'Very wet, soft blooms with granulation: clouds, foliage masses, dreamy backgrounds.',
  p2wcsplatter: 'Flicks of paint drops: splashes, stars, texture.',
  p2brushpen: 'A flexible brush pen: very thin to bold with pressure, for lettering and expressive ink.',
  p2marker: 'A see-through marker: layers get darker where they overlap, like real alcohol markers.',
  p2fineliner: 'A very fine, even pen for details and small text.',
  p2dippen: 'A sharp dip pen: hairline when light, thick when pressed, with clean tapers.',
  p2charcoal2: 'A broad, grainy charcoal stick for bold value sketches.',
  p2pastel: 'Chalky soft pastel on rough paper.',
  p2crayon: 'A waxy crayon with lots of paper texture showing through.',
  p2spray: 'Spray-can paint with a speckled edge: graffiti and grunge.'
});
function installBrushPack2() {
  const ids = [];
  for (const [, tools] of BRUSH_PACK2) for (const id in tools) {
    const [name, ic, preset] = tools[id];
    TOOLDEF[id] = { name, kind: 'brush', icon: ic, preset };
    settings[id] = { ...preset };
    ids.push(id);
  }
  if (typeof TOOL_TIPS === 'object') Object.assign(TOOL_TIPS, PACK_TIPS);
  if (!GROUPS.some(g => g.id === 'pack2')) {
    const at = GROUPS.findIndex(g => g.id === 'pack');
    GROUPS.splice(at < 0 ? GROUPS.length : at + 1, 0, { id: 'pack2', name: 'Brush pack 2', key: '', icon: 'brush', subs: ids, tabs: BRUSH_PACK2.map(([t, tools]) => [t, Object.keys(tools)]) });
  }
}
