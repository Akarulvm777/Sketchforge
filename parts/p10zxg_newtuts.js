/* ---------- Tutorials: New in 3.x (3.15) ----------
   Guided tours of the parts added in 3.7–3.15, in their own "New in 3.x" group of Help › 📚 Tutorials (and the Help
   menu, through installMoreTutorials of p10zxf: they are pushed into MORE_TUTORIALS here, before it runs). Each step
   points at the real button where there is one (a list of selectors: the first visible wins, '#viewport' as the
   fallback for phones) and most have "Show me". tuttest checks every target on desktop and phone. */
const NEW_TUTORIALS = [
  { id: 'n_pixel2', icon: '🗺', title: 'Pixel art: colours, tags and levels', desc: 'Swap colours, name animations, build a game level.', steps: [
    { el: [menuEl('Pixel')[0], '#viewport'], t: 'Swap colours', x: 'Pixel › <b>🔁 Swap colours</b>: every colour of your sprite (in every frame) with a picker. Change red to blue and you have a second enemy in one click.', demo: ['Try it', () => { if (!state.pixelArt) pixelNew('art', { size: 32, palette: 1 }); pxSwapDialog(); }] },
    { el: [menuEl('Pixel')[0], '#viewport'], t: 'Animation tags', x: 'Pixel › <b>🏷 Animation tags</b>: name parts of a sprite (walk = frames 1–4, jump = 5–8). They go into the sprite-sheet JSON, plus an Aseprite-style JSON that most game-engine importers read.', demo: ['Open tags', () => { if (!state.pixelArt) pixelNew('sprite', { fw: 32, frames: 8, fps: 8 }); pxTagsDialog(); }] },
    { el: ['#viewport'], t: 'Build a level', x: 'In a tileset: Pixel › <b>🗺 Make a level from this tileset</b>. Choose a tile in the tile picker, then tap or drag with the <b>Tile stamp</b>; Alt-drag erases. Animated tilesets play in the Tile preview.' }
  ] },
  { id: 'n_anim2', icon: '〰', title: 'Easing curves and walk cycles', desc: 'Shape the motion of a tween; a walk guide to draw over.', steps: [
    { el: [menuEl('Animation')[0], '#viewport'], t: 'Easing curve', x: 'Click a frame inside a tween, then Animation › <b>〰 Easing curve</b> (or right-click the timeline). Drag the two handles: steep = fast, flat = slow, above the box = overshoot. Presets: ease in / out, back, snap.' },
    { el: [menuEl('Animation')[0], '#viewport'], t: 'Walk cycle guide', x: 'Animation › <b>🚶 Walk cycle guide</b> adds a stick figure on 8, 12 or 16 frames (Contact, Down, Passing, Up) on a guide layer that is never exported. Draw your character over it on the Character layer.', demo: ['Add a walk guide', () => { newDocument(800, 800, 1, 12, false, 'Walk cycle'); walkAdd(8, false); }] }
  ] },
  { id: 'n_symmove', icon: '🪞', title: 'Move the symmetry line', desc: 'Put the mirror line anywhere, turn it, and let it hide.', steps: [
    { el: ['#symBtn', '#viewport'], t: 'Move it anywhere', x: 'Turn on <b>Symmetry</b>. Drag the <b>round dot</b> on the pink line to move it anywhere on the page (it snaps to the centre), and the <b>diamond</b> to turn it (Shift = 15° steps).', demo: ['Turn symmetry on', () => CMD.symVertical()] },
    { el: ['#symBtn', '#viewport'], t: 'It hides by itself', x: 'When you are not using it, the line fades away so you see only your drawing. It comes back when you open Symmetry ▾, move the mouse near it, or pick the Symmetry ruler. Tick <b>Always show the line</b> in Symmetry ▾ to keep it.' }
  ] },
  { id: 'n_seppart', icon: '✂', title: 'Separate a part onto its own layer', desc: 'Click a piece of your drawing: it moves to a new layer.', steps: [
    { el: ['#toolbox [data-group=wand]', '#viewport'], t: 'Click a part', x: 'Pick <b>Auto select › Separate part</b> and click a piece of your drawing (an arm, a hat, an eye…): it is <b>selected</b>, like a selection tool (Shift+click adds more pieces). Press <b>✂ New layer</b> on the bar under it: the piece is <b>cut</b> onto a new layer just above, at the same place — not a copy. <b>Jump gaps</b> joins pieces with tiny gaps.', demo: ['Choose Separate part', () => CMD.sepPartTool()] },
    { el: ['#toolbox [data-group=wand]', '#viewport'], t: 'Or select it', x: 'Any selection works too: select an area with a selection tool and press <b>✂ New layer</b> on the bar under it (or Ctrl+Shift+X). Undo puts it back in one step.' }
  ] },
  { id: 'n_tools320', icon: '🧩', title: 'Colour fast, bend parts, trace, stabiliser', desc: 'Auto-flat then click to colour, parts that bend, trace a picture.', steps: [
    { el: ['#toolbox [data-group=fill]', '#viewport'], t: 'Colour a whole character', x: '<b>🎨 Auto-flat</b> (Fill tool, or Layer menu) puts a flat colour in every closed area of your line art, then picks <b>Recolour part</b>: choose a colour and click an area.', demo: ['Choose the Fill tool', () => { selectGroup('fill'); selectTool('fill'); }] },
    { el: ['#toolbox [data-group=fill]', '#viewport'], t: 'See the gap closing', x: 'With <b>Close gaps</b> on, the lines the fill adds to close gaps show <b style="color:#e33">in red</b> before you click — you see why a fill would leak.' },
    { el: ['#toolbox [data-group=wand]', '#viewport'], t: 'Parts that bend', x: '<b>Separate part</b> › ✂ New layer: tick <b>Bend at a joint</b> in Tool Property (it is off by default) and the new part follows its old layer and turns around the place where they touch. Drag it with <b>Bone: pose</b>.' },
    { el: ['#viewport'], t: 'Trace and stabiliser', x: '<b>Layer › ✏️ Trace image</b> turns a picture into light-blue sketch lines to ink over. Each brush now remembers its own <b>Stabiliser</b> (Off / Low / Mid / High).', demo: ['Open Trace image', () => CMD.traceImage()] },
    { el: ['#layerList', '#viewport'], t: 'Export a picture or one layer', x: '<b>File › 🖼 Export image</b> saves PNG, JPEG, WebP, BMP, TIFF, GIF, ICO, SVG, PDF or PSD, see-through or not. To save <b>only one layer</b>, right-click it (or press its ⋯) › <b>⬇ Export this layer</b>.', demo: ['Open Export image', () => CMD.exportImage()] },
    { el: ['#layerTools', '#viewport'], t: 'Quick sizes and layer tools', x: 'Select a part and press <b>⬇ Export</b> on the bar under it to save only that part. In Export image, <b>Quick sizes</b> set Instagram, TikTok, YouTube, stickers or A4 print in one tap. Above the layers: <b>🔍 Find a layer</b> and <b>S / M / L</b> thumbnails; tick layers and press <b>⤓ Merge</b> to join them.', demo: ['Find a layer', () => CMD.findLayer()] }
  ] },
  { id: 'n_tools319', icon: '🧽', title: 'Lasso eraser, recolour a part, liquify', desc: 'Erase with a loop, recolour a piece by clicking it, restore liquify.', steps: [
    { el: ['#toolbox [data-group=eraser]', '#viewport'], t: 'Lasso eraser', x: '<b>Eraser › Lasso eraser</b>: draw a loop — everything inside it is erased at once.', demo: ['Choose the lasso eraser', () => { selectGroup('eraser'); selectTool('eraselasso'); }] },
    { el: ['#toolbox [data-group=fill]', '#viewport'], t: 'Recolour a part', x: '<b>Fill › Recolour part</b>: click a line or a shape — the whole piece takes the main colour. <b>Keep shading</b> keeps its light and dark parts.', demo: ['Choose Recolour part', () => { selectGroup('fill'); selectTool('fillpart'); }] },
    { el: ['#toolbox [data-group=wand]', '#viewport'], t: 'Separate by area', x: '<b>Separate part</b> now has <b>Area between lines</b>: click inside a shape closed by lines to select that colour area (useful on a colour layer).' },
    { el: ['#viewport'], t: 'Liquify', x: 'The <b>Liquify</b> brush has <b>Twirl left</b> and <b>Restore</b> (paints the drawing back), and pen pressure sets the strength.' }
  ] },
  { id: 'n_brush2', icon: '🖌', title: 'Brush pack 2', desc: 'Watercolour, brush pen, markers, charcoal, pastel, crayon, spray.', steps: [
    { el: ['#toolbox [data-group=pack2]', '#viewport'], t: '12 new brushes', x: 'The <b>Brush pack 2</b> group has three tabs: <b>Watercolour</b> (flat wash, round, wet bloom, splatter), <b>Ink & marker</b> (brush pen, alcohol marker, fine liner, dip pen) and <b>Texture</b> (charcoal, pastel, crayon, spray paint).', demo: ['Choose the brush pen', () => { selectGroup('pack2'); selectTool('p2brushpen'); }] }
  ] },
  { id: 'n_pixel', icon: '🟩', title: 'Pixel art, sprites and game tiles', desc: 'Crisp pixel tools, sprite sheets for games, seamless tiles.', steps: [
    { el: [menuEl('Pixel')[0], '#viewport'], t: 'Start a pixel file', x: 'Menu <b>Pixel</b> (or Home › 🟩 Pixel art): choose <b>Pixel art</b> (16–256 px), <b>Sprite animation</b> (frame size × frames, onion skin on) or <b>Game tileset</b> (tiles with a grid that is never exported). Pick a retro palette too.', demo: ['Make a 32 × 32 file', () => pixelNew('art', { size: 32, palette: 1 })] },
    { el: ['#toolbox [data-group=pixel]', '#viewport'], t: 'Pixel tools', x: '<b>Pixel pen</b> paints whole square pixels; <b>Pixel-perfect</b> removes the extra corner pixels so lines stay 1 pixel thin. Also: eraser, <b>Dither</b> (checker patterns), <b>Shade</b> (one step darker / lighter), line, rectangle, ellipse and an exact <b>fill</b>.', demo: ['Choose the Pixel pen', () => { selectGroup('pixel'); selectTool('pxpen'); }] },
    { el: ['#viewport'], t: 'Grid and tiles', x: 'Zoom in: the <b>pixel grid</b> appears (Pixel › Pixel grid). For game tiles, <b>Pixel › 🔲 Tile preview</b> repeats your picture 3 × 3 so you can see seams.', demo: ['Open a tileset', () => { pixelNew('tiles', { tile: 16, cols: 8, rows: 8, palette: 3 }); tilePreview(true); }] },
    { el: [menuEl('Pixel')[0], '#viewport'], t: 'Export for games and posts', x: '<b>Export bigger PNG</b> scales ×2 … ×16 with sharp pixels (no blur). <b>Export sprite sheet + JSON</b> makes one picture with every frame plus a JSON file (frame boxes, size, fps) for game engines.' }
  ] },
  { id: 'n_speedpaint', icon: '📱', title: 'Speed-paint videos', desc: 'Record, export for TikTok / Reels, share.', steps: [
    { el: ['#tlBtn', '#viewport'], t: 'Recording is on', x: '<b>● REC Time-lapse</b> records your drawing in the background (a picture after almost every stroke). Tap it to turn it on / off.' },
    { el: ['#tlBtn .caret', '#tlBtn', '#viewport'], t: 'Export the video', x: 'Tap <b>▾</b>: choose the length and the shape — <b>Vertical 9:16</b> for TikTok / Reels / Shorts, square, wide. Smooth strokes, the finished picture first and a speed label are on by default.', demo: ['Open it', () => CMD.timelapse()] },
    { t: 'Share it', x: 'After <b>Export video</b>, the <b>📤 Share video</b> button sends it straight to TikTok, Instagram, Photos or a message (iPad, phones and the apps).' }
  ] },
  { id: 'n_seltrans', icon: '⤢', title: 'Transform a selection', desc: 'Scale, rotate, stretch, distort the part you selected.', steps: [
    { el: [toolEl('select'), '#viewport'], pre: tutGroup('select'), t: 'Select a part', x: 'Use a selection tool (lasso, rectangle…) around the part you want to change. A bar appears at the bottom of the canvas.', demo: ['Select all', () => CMD.selectAll()] },
    { el: ['#selBar', '#viewport'], t: 'The selection bar', x: '<b>⤢ Transform</b>, <b>Deselect</b>, Invert, Copy, Cut and Fill — big buttons that are easy to tap on iPad.' },
    { el: ['#selBar', '#viewport'], t: 'Change it', x: 'Drag a <b>corner</b> to scale (🔒 Keep shape keeps the proportions), an <b>edge</b> to stretch, the <b>round handle</b> to rotate, inside to move. <b>◇ Distort</b> moves each corner on its own. ✓ Apply or ✕ Cancel (Enter / Esc).', demo: ['Transform', () => { if (!sel.has && CMD.selectAll) CMD.selectAll(); CMD.selTransform && CMD.selTransform(); }] }
  ] },
  { id: 'n_shapetween', icon: '✨', title: 'Shape tween', desc: 'The app draws the frames between two drawings.', steps: [
    { t: 'Two drawings', x: 'Draw a drawing, leave some empty frames, draw the next one (on a <b>vector layer</b> the lines really change shape: a ball that squashes).', demo: ['Open the bouncing ball', () => tplStart('bounce')] },
    { el: [menuEl('Animation')[0], '#viewport'], t: 'Make the in-betweens', x: 'Go back to the first drawing and choose Animation › <b>✨ Shape tween</b>. Every frame between them is drawn, and they stay normal drawings you can fix. One Undo removes them.' },
    { el: ['#btnPlay', '#playBtn', '#viewport'], t: 'Play it', x: 'Press <b>▶</b> to watch it. Draw the lines of both drawings in the same order for the nicest result.' }
  ] },
  { id: 'n_history', icon: '🕘', title: 'History panel', desc: 'Every step of your file; tap one to go back.', steps: [
    { el: [menuEl('Window')[0], '#viewport'], t: 'Open History', x: 'Window › <b>🕘 History</b> (Ctrl+Shift+H).', demo: ['Open it', () => CMD.historyPanel()] },
    { el: ['#histWin', '#viewport'], t: 'Go back in time', x: 'Each step has a name (the tool or command) and a time. Tap an older step to go back to it; the undone steps stay <b>grey</b> — tap one to come forward again. Drawing something new removes them.' }
  ] },
  { id: 'n_stickers', icon: '🏷', title: 'Animated stickers', desc: 'Transparent moving stickers for Telegram, Discord, WhatsApp.', steps: [
    { t: 'Make a little animation', x: 'A few frames are enough (a wave, a blink). Hide the paper or not: stickers always have a transparent background.', demo: ['Open the sticker sheet', () => tplStart('stickers')] },
    { t: 'Export it', x: 'Animation › Export animation › <b>Animated sticker (PNG)</b> — or WebP where available. Tick <b>Sticker size</b> for 512 px. Soft edges and all colours are kept (better than GIF).', demo: ['Open Export', () => { CMD.exportAnim(); const f = $('#expFormat'); if (f) { f.value = 'apng'; f.dispatchEvent(new Event('change')); } }] }
  ] },
  { id: 'n_colours', icon: '🎨', title: 'Matching colours', desc: 'Colour harmony and colours from a picture.', steps: [
    { el: ['#harmRow', '#viewport'], pre: () => tutDock('left'), t: 'Colours that match', x: 'Under the colour wheel: 5 colours that go with your main colour. Choose the rule (Complementary, Analogous, Triad…), tap one to use it, <b>＋</b> adds them to your colour set.' },
    { el: ['#csMenu', '#viewport'], t: 'Colours from a picture', x: 'Colour panel <b>⋯</b> › 🖼 Colours from a picture: choose a photo or artwork you like (or your drawing) and its main colours become a new colour set.', demo: ['Try it', () => CMD.colorsFromImage()] }
  ] },
  { id: 'n_start', icon: '🏠', title: 'Templates and the daily idea', desc: 'Ready-made files and a new drawing idea every day.', steps: [
    { el: ['#startHub .hub-daily', '#viewport'], pre: () => hubOpen('home'), t: "Today's drawing idea", x: 'A new idea every day. <b>✏️ Draw it</b> opens a file for it; draw 5 strokes to keep your <b>🔥 streak</b>. <b>🎲 Another idea</b> if you want a different one.' },
    { el: ['#startHub .hub-tpl', '#viewport'], pre: () => hubOpen('home'), t: 'Starter templates', x: 'Bouncing-ball animation, 4-panel comic, sticker sheet, character turnaround and a vertical speed-paint page. Help lines are on a Guide layer that is never exported.' }
  ] },
  { id: 'n_poses', icon: '🧍', title: '3D pose library', desc: '30 ready poses, mirror and save your own.', steps: [
    { el: ['#btn3d', '#viewport'], t: 'Open the 3D model', x: 'A posable figure to draw from.', demo: ['Open it', () => CMD.show3d()] },
    { el: ['#m3dPoses', '#viewport'], t: 'Pick a pose', x: 'Poses in groups: <b>Everyday</b> (wave, arms crossed…), <b>Action</b> (punch, kick, jump…), <b>Sitting & low</b>, <b>Manga</b> (hero landing, ninja run…). Then turn any joint with the rings.' },
    { el: ['#m3dPoses .posetools', '#m3dPoses', '#viewport'], t: 'Mirror and save', x: '<b>⇋ Mirror pose</b> swaps left and right. <b>＋ Save my pose</b> keeps your own pose under “My poses” for next time.' }
  ] },
  { id: 'n_texture', icon: '🧻', title: 'Brush textures', desc: 'Paper grain that reacts to your pressure.', steps: [
    { el: [toolEl('pencil'), '#viewport'], pre: tutGroup('pencil'), t: 'A textured brush', x: 'Pencils, charcoal, pastels and many brushes have a paper texture. Choose one, then look at <b>Tool Property › Texture</b>.' },
    { el: ['#propBody', '#viewport'], pre: () => tutDock('left'), t: 'Make it yours', x: '<b>Press harder = less grain</b>: light strokes are grainy, strong ones fill in. <b>Size follows the brush</b>, a <b>second texture</b> on top, contrast, rotation — with a live preview of the stroke.' }
  ] },
  { id: 'n_tablet', icon: '📲', title: 'iPad & phone buttons', desc: 'Brush, Colour, Layers, View — one tap each.', steps: [
    { el: ['#touchbar', '#viewport'], t: 'One button per thing', x: 'On iPad and phones: <b>🖌 Brush</b> (tools and settings), <b>🎨 Colour</b>, <b>🗂 Layers</b>, <b>🧭 View</b>. Tap the canvas to close them.' },
    { el: ['#quickSliders', '#viewport'], t: 'Quick sliders', x: 'Next to the canvas: brush <b>size</b> and <b>opacity</b> without opening anything. Hold your pen still at the start of a stroke to pick a colour; hold at the end to make a perfect shape.' }
  ] },
  { id: 'n_cloud', icon: '☁', title: 'Auto cloud backup', desc: 'Never lose a drawing.', steps: [
    { el: ['#acctBtn', '#viewport'], t: 'Sign in', x: 'Sign in with Google or GitHub (top right). Your drawing is then copied to your cloud by itself every 10 minutes while you work, as “Backup – name”.' },
    { t: 'Open it anywhere', x: '☁ Account › <b>My cloud files</b> opens your drawings and backups on any device. ☁ Account › Auto backup turns it off, Back up now copies it at once.' }
  ] },
  { id: 'n_speed', icon: '⏱', title: 'Speed check', desc: 'Find out what is slow on your device.', steps: [
    { el: [menuEl('Help')[0], '#viewport'], t: 'Start it', x: 'Help › <b>⏱ Speed check</b>, then draw a few strokes with the brushes that feel slow.', demo: ['Start it', () => CMD.speedCheck()] },
    { el: ['#speedBadge', '#viewport'], t: 'Send the results', x: 'Press <b>Show results</b>: a table per brush (screen speed, time per movement, pen lift) and which parts take the time. Take a screenshot and send it to the developer.' }
  ] }
];
for (const t of NEW_TUTORIALS) { t.cat = 'New in 3.x'; if (!MORE_TUTORIALS.some(x => x.id === t.id)) MORE_TUTORIALS.push(t); }
