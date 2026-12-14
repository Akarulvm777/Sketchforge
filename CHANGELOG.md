# Changelog

Every Sketchforge update, newest first. Each section is `## <version>: <title>`; the app's What's new window, the
website and the GitHub release notes are made from this file (see `build.py`, `tools/build_site.mjs`,
`tools/release_notes.py`).

## 3.22: export a selected part, quick sizes, layer panel tools

- New: select a part of your drawing and press ⬇ Export on the bar under it (or Select › Export the selected part) to save only that part, cut out and see-through around it. Take it from the current layer or from everything you see.
- New: Quick sizes in Export image. One tap sets Instagram post, Story / TikTok, X / Twitter post, YouTube thumbnail, phone wallpaper, sticker 512 px, emoji 128 px or A4 print at 300 dpi (PDF). Your picture fits inside, nothing is cut.
- New: 🔍 Find a layer by name at the top of the Layer panel, and S / M / L to make the layer thumbnails smaller or bigger.
- New: 🔒 on a folder locks or unlocks all its layers at once.
- New: tick some layers and press ⤓ Merge (or Layer › Merge ticked layers) to join them into one layer, even when they are not next to each other. One undo brings them back.

## 3.21: export images in many file types, export one layer

- New: File › 🖼 Export image. Save your picture as PNG, JPEG, WebP, AVIF, BMP, TIFF, GIF, ICO (icon), SVG, PDF or PSD. Choose a see-through (transparent) background, the paper colour or white, a size from 25 % to 400 %, and cut away empty edges. A preview shows the result first, and on phones and iPad a Share button sends it straight to other apps.
- New: export just one layer. Right-click a layer (or press its ⋯ button) › ⬇ Export this layer, in any of these file types, see-through around the drawing. Tick several layers to get one file for each layer in a ZIP. Also in Layer › Export this layer as an image.
- Fixed: Separate part › ✂ New layer no longer adds a bone. The new layer is a normal free layer. If you want the part to bend at a joint, tick "Bend at a joint" in Tool Property.
- Fixed: clicking a layer no longer makes the Layer panel jump back to the top.
- Fixed: the layer options menu (right-click or ⋯) opened in the top-left corner of the window. It now opens next to the layer.

## 3.20: colour a character in a few clicks, parts that bend, trace a picture

- Fixed: on a touch screen, a two-finger tap could not undo a fill. Its first finger filled again, so the undo only took away that new fill. With a finger, the fill bucket and magic wand now act when you lift your finger, and pixel tools put back what the first finger drew.
- Fixed: closing a tutorial while a step was still appearing could cause an error.
- Fixed: filling a layer that was moved with the Move tool put the colour in the wrong place (shifted by the move). The fill now lands inside the lines, and Enclose and fill works on moved layers too.
- Fixed: moving or transforming a selected part no longer makes it blurry. A move or flip keeps every pixel sharp, big shrinks keep their detail, and transforming the same part again starts from the original pixels instead of blurring it more each time. Moving a layer with the Move tool also lands on whole pixels.
- 🎨 **Colour a whole character fast**: 🎨 Auto-flat puts a flat colour in every closed area of your line art, then goes straight to **Recolour part** — pick a colour and click an area to give it its real colour (on the Flats layer it changes just that colour area).
- 🔴 **See the gap closing before you fill**: with the Fill tool's **Close gaps** on, the lines the fill will add to close gaps show in red on your drawing, so you know why it would leak or stop.
- 🦴 **Parts that bend**: Separate part › ✂ New layer now links the new part to its old layer with a joint where they touch (**Bend at a joint**, on by default) — drag it with Bone: pose and it turns at the joint.
- 🖊 **Stabiliser for each brush, remembered**: Off / Low / Mid / High buttons in Tool Property; each brush keeps its own value, also after restarting.
- ✏️ **Trace image** (Layer menu): turns a picture into light-blue sketch lines on a draft layer, hides the picture and gives you an Ink layer on top.

## 3.19: lasso eraser, recolour a part, better liquify, and a bigger website

- 🧽 **Lasso eraser** (Eraser group): draw a loop — everything inside it is erased at once.
- 🎨 **Recolour part** (Fill group): click a line or a shape and the whole piece takes the main colour. **Keep shading** keeps its light and dark parts.
- ✂ **Separate part** has a second mode, **Area between lines**: click inside a shape closed by lines (all layers count) to select that colour area — handy to take a colour off your colour layer.
- 🌀 **Liquify brush**: new **Twirl left** and **Restore** (paints the drawing back the way it was), and pen pressure now sets the strength.
- 🌐 Website: **Start in one click** — pick Illustration, Comic, Animation, Pixel art, Sprite, Stickers, Character sheet or Speed paint and the studio opens with that file ready.
- 🌐 Website: a **feature tour** page with short clips recorded in the real app, and **Help** pages with every tutorial and common question (searchable).
- 🌐 Website: a **weekly drawing challenge** on the Gallery — tick “Enter this week's challenge” when you share your art on Shared.
- 🌐 Website: the download card for your device now comes first.

## 3.18: a symmetry line you can move, and separate a part onto its own layer

- ✂ **Separate part** (Auto select group): click a piece of your drawing — an arm, a hat, an eye — to select it (Shift+click adds more pieces). The bar under the selection has **✂ New layer**: the piece is cut from the layer and put on its own new layer, at the same place (not a copy). Works with any selection, also Ctrl+Shift+X.
- The selection bar now sits just under what you selected, instead of at the bottom of the screen.

- 🪞 **Move the symmetry line anywhere**: drag the round dot on the pink line to put it wherever you want (not only the page centre — it still snaps there), and drag the diamond to turn it (Shift = 15° steps). Works with mirror, 4-way, radial and kaleidoscope.
- 👻 **The line hides by itself** when you are not using it, so you only see your drawing. It comes back when you open Symmetry ▾, move the mouse near it or pick the Symmetry ruler. Symmetry ▾ › **Always show the line** keeps it on screen.

## 3.17: easing curves, walk cycles, brush pack 2, pixel art levels and a website gallery

- 〰 **Easing curve** for tweens (Animation menu, or right-click the timeline): drag two handles to make a motion start slow, end slow, overshoot or snap, with ready presets and a live preview.
- 🚶 **Walk cycle guide**: a stick figure walking on 8, 12 or 16 frames (Contact, Down, Passing, Up), on a guide layer that is never exported — draw your character over it.
- 🖌 **Brush pack 2**: 12 new brushes — flat wash, round watercolour, wet bloom, splatter, brush pen, alcohol marker, fine liner, dip pen, charcoal, soft pastel, wax crayon and spray paint.
- 🔁 **Swap colours** (Pixel menu): recolour every frame of a sprite in one go — a red enemy becomes a blue one.
- 🏷 **Animation tags** (walk, jump, idle…) go into the sprite-sheet export, with an extra Aseprite-style JSON file that most game-engine importers read.
- 🗺 **Build a game level** from your tileset with the new Tile stamp tool and tile picker; animated tilesets play in the Tile preview.
- 🖼 The website has a **Gallery** of art shared by the community.
- New tutorials for all of it (Help › 📚 Tutorials › New in 3.x).

## 3.16: pixel art studio — sprites and game tiles

- New **Pixel** menu, Home card and first-start choices: **Pixel art** (16–256 px), **Sprite animation** (frame size, number of frames, speed; onion skin on) or **Game tileset** (tile size × tiles, with a tile grid that is never exported).
- Pixel files show crisp, sharp pixels when you zoom in, with a **pixel grid**.
- New **Pixel art** tools: Pixel pen (1–8 px squares, **Pixel-perfect** lines without extra corner pixels), Pixel eraser, **Dither pen** (checker / 25 % / 75 % / lines), **Shade pen** (each pixel one step darker or lighter, following your palette), Pixel line, rectangle and ellipse, and an exact **Pixel fill** (no blurry edges). All of them work with Symmetry and selections.
- 5 retro palettes made for pixel art.
- **Tile preview**: your tile repeated 3 × 3 to check that it joins without seams.
- Exports keep pixels sharp: **Export bigger PNG** (×2 to ×16), the animation export has 200 / 400 / 800 % sizes, and **Export sprite sheet + JSON** gives one picture with every frame plus a file that game engines can read (frame boxes, size, speed).
- New tutorial: Help › 📚 Tutorials › Pixel art, sprites and game tiles.

## 3.15: Daily ideas, matching colours, cloud backup and tutorials for everything new
- 🎯 A new drawing idea every day on the Home screen: ✏️ Draw it opens a file for it, 5 strokes keep your 🔥 streak going, 🎲 Another idea if you want a different one.
- Colours that match: under the colour wheel, 5 colours that go with your main colour (complementary, analogous, triad, split, square, shades, warm & cool); tap one to use it, ＋ adds them to your colour set.
- Auto cloud backup: when you are signed in, the drawing you work on is copied to your cloud every 10 minutes while it changes, as "Backup – name" (☁ Account › My cloud files). You can turn it off or back up at once from the ☁ Account menu.
- First start asks "What do you want to make?" (Illustration, Comic, Animation, Stickers) and opens a ready file and its guide.
- 12 new guided tutorials in Help › 📚 Tutorials › New in 3.x, with "Show me" buttons: speed-paint videos, transform a selection, shape tween, history, stickers, matching colours, templates and daily idea, 3D poses, brush textures, iPad buttons, cloud backup, Speed check.

## 3.14: Starter templates and a 3D pose library
- Starter templates on the Home screen (and File › Template): a bouncing-ball animation ready to play, a 4-panel comic, a sticker sheet, a character turnaround sheet (front, 3/4, side, back with height lines) and a vertical speed-paint page with time-lapse recording on. Help lines sit on a Guide layer that is never exported.
- 3D pose library: 22 more poses for the 3D model in groups (Everyday, Action, Sitting & low, Manga): wave, hands on hips, arms crossed, punch, kick, jump, crouch, hero landing, ninja run and more.
- ⇋ Mirror pose swaps left and right; ＋ Save my pose keeps your own poses for next time.

## 3.13: Faster pen lift, history panel, stickers, colours from a picture
- Lifting the pen after a stroke is much faster (7× in our tests; the iPad froze for over a second): the Tool Property panel is no longer rebuilt after every stroke, and texture previews are kept instead of redrawn.
- Help › ⏱ Speed check now also shows which parts of drawing and of the pen lift take the time, to find the last slow spots on your device.
- 🕘 History panel (Window › History, Ctrl+Shift+H): every step of your file in a list; tap an older step to go back to it, tap a grey one to come forward again.
- Animated stickers: Export animation › Animated sticker (PNG or WebP), with a transparent background and soft edges, 512 px for Telegram, Discord and WhatsApp.
- 🖼 Colours from a picture (Colour panel ⋯ or Window menu): pick a photo or artwork, or use your drawing, and its main colours become a new colour set.

## 3.12: Brush pack, shape tweens and sharing
- Brush pack: a new group in the tool palette with 15 ready-to-use brushes in 4 tabs. Inking: Ink liner, Comic inker, Sumi ink brush. Sketch: HB pencil, Soft 6B pencil, Coloured pencil. Paint: Gouache and Oil paint that mix with the colours under them, Dry brush, Ink wash. Nature & FX: Hair & fur, Leaves & foliage, Clouds, Stipple dots, Soft glow.
- Shape tween (Animation › ✨ Shape tween): draw two drawings a few frames apart and the app draws every frame between them. On a vector layer the lines really change shape (a ball that moves and squashes); on a normal layer the drawings fade into each other. The in-betweens are normal drawings you can still change, and it is one undo step.
- 📤 Share video: after exporting a speed-paint time-lapse, send it straight to TikTok, Instagram, Photos or a message (iPad, phones and the Android / iPad apps).

## 3.11: Speed-paint time-lapse videos
- Time-lapse ▾ now makes speed-paint videos: new strokes fade in smoothly instead of jumping, at a steady 30 frames per second.
- Choose the video shape: as recorded, vertical 9:16 for TikTok / Reels / Shorts, square 1:1 for Instagram, or wide 16:9 for YouTube. Empty space is filled with a soft blurred copy of your picture.
- Optional: show the finished picture first (1 s), and a small "Inkvessa Draw ×35" label showing how much faster than real time it plays. The last picture stays 2 s at the end.
- More snapshots: one after almost every stroke (it waits about 1 s of calm instead of 2 s), so the video shows your drawing grow step by step. Your choices are remembered.

## 3.10: Speed check
- Help › ⏱ Speed check: draw a few strokes with your brushes, then Show results: a table per brush (screen frames per second, time per pen movement and per dot, pen lift) and your device details, to find exactly what is slow on your iPad, phone or computer.

## 3.9: Transform a selection, and lighter brushes on iPad
- Selection bar: whenever something is selected, a bar at the bottom of the canvas gives ⤢ Transform, ⬚ Deselect, Invert, Copy, Cut and Fill (easy on iPad and phones).
- Transform a selection: drag a corner to scale (🔒 Keep shape for the same proportions), an edge to stretch, the round handle to rotate, inside to move; ◇ Distort moves each corner on its own; flip left / right or up / down; ✓ Apply or ✕ Cancel (also Select › Transform selection, Ctrl+T).
- After moving or transforming a selected part, picking a brush drops the selection, so you can draw everywhere again (before, the place it came from could not be drawn on).
- Soft and picture brushes draw each dot from a ready-made small copy of the tip instead of shrinking the big tip every time: much less work for iPad / iPhone browsers.

## 3.8: Inkvessa Draw — new name and logo
- New name: **Inkvessa Draw**.
- New logo: a big "I" shaped like a pen, a tilted "D" with two big eyes and a sparkle stroke, in the same neon colours.
- Faster drawing on big pages (phones, iPad): the line being drawn is shown in small pieces instead of re-sending the whole page to the screen at every pen movement, and lifting the pen is quicker. Erasers too.

## 3.7: Brush textures with more control
- Press harder = less grain now works for every textured brush: a light touch keeps the grain, pressing fills it in (before: only "on each dab").
- Texture grows with the brush size (tick it in Tool Property › Texture): a big brush gets a big grain.
- Second texture: mix two textures on one brush (for example Canvas weave + Fine noise), with its own strength and scale.
- Live preview: Tool Property shows a sample stroke with the texture, and it changes as you move the settings.
- 8 new textures: pastel paper, dry brush streaks, watercolour granulation, soft clouds, stipple dots, hatching, burlap and concrete.

## 3.6: Inkvessa — text you can edit, adjustment layers, camera, PDF and more
- New name: Nexilune is now **Inkvessa** — a name nobody else uses, so searching "Inkvessa" finds the app. Your files, settings and tools stay as they are.
- Website download buttons point to the right files again.
- iPad and phones: each thing has its own button: 🖌 Brush, 🎨 Colour, 🗂 Layers and 🧭 View open only their own panel. Quick size and opacity sliders on the side of the canvas.
- Editable text: every text is its own text layer. Click it again with the Text tool to change the words; size, font, colour and balloon in Tool Property change it at once.
- Adjustment layers (Layer menu): Hue / Saturation, Brightness & contrast, Levels, Tone curve, Colour balance, Gradient map, Posterize, Threshold and Invert change everything below without touching it. Double-click to change them any time; erase parts to limit them.
- Animation camera (Animation › Camera): pan, zoom and rotate keys that glide between frames. Watch playback through it; videos, GIFs and pictures are framed by it.
- Comic pages out (File › Export pages, Ctrl+P): one PDF at print size, PNG pages in a ZIP, or print.
- Your own keyboard shortcuts for every command and tool (Help › Keyboard shortcuts).
- Layer effects: border (outline), drop shadow and outer glow that follow your drawing.
- Reference window (Window menu): keep reference pictures next to the canvas, zoom, flip, pick colours from them.
- Curve ruler and concentric ruler.
- Brush textures: 8 new textures (linen, cold-press, sponge, crackle, sand, wood, kraft fibres, fine noise), contrast / brightness / invert / rotation for every texture, texture on each dab with "press harder = less grain", and a texture preview.

## 3.5: Open your Clip Studio files with their layers
- Clip Studio files (.clip) now open with all their layers: names, order, folders, hidden layers, opacity, blend modes (Multiply, Overlay…), clipping, masks and "Layer color". Before, they opened as one flat picture.
- Animations too: every animation folder becomes an animated layer with each drawing on its frame, at the same frame rate, and the background sound comes with it.
- Vector and text layers come in as pictures you can paint on. If a file can't be read, it still opens as a flat picture.

## 3.4: Sketchforge is now Nexilune
- New name: Sketchforge is now **Nexilune**, with a new logo (the glowing N) in the app, on the website and on your home screen.
- Nothing to do: your drawings, drafts, settings and imported tools are kept, and installed apps update themselves as before. Files you saved (.sketchforge) still open.

## 3.3: Languages, Home tab, drafts, import window, pressure curve
- Sketchforge speaks your language: it follows the language of your computer or phone, and asks once at the first start and after each update (Help › 🌐 Language… any time). English, ไทย, Français, Español, Português, Deutsch, 日本語, 中文, 한국어 (menus, panels and main windows).
- 🏠 Home tab next to your file tabs: the start page stays one click away while you draw.
- Real files and drafts: auto-save only writes files you saved yourself; new unsaved work is kept as a draft on the Home page. Closing a file always asks if you want to save it as a real file. Drafts are removed when you reset Sketchforge or install it fresh.
- Import window: when you import Clip Studio tools, a window shows each tool being studied with a percentage — reading, images, settings, where it goes, a test stroke and its preview. Nothing is downloaded.
- Pen pressure curve you drag to shape (View › Pen pressure & touch): click to add a point, double-click to remove one.
- Tools without a picture now show a sample in the Sub Tool list: balloons, panels, rulers, shapes, fills, selections, text, manga tones…
- 3D model: the coloured rotation rings are back on for everyone, thicker and easier to grab ("◎ Rings" button). Deleting the 3D model layer removes the model (undo brings it back).
- Under the hood: cleaner architecture so future updates break less (modules start on their own, shared hooks).

## 3.2: 3D model layer, new website, no more freezes when you pause
- Fixed: short freezes just before the pen touched the canvas, or right after changing the colour, the brush size or the tool. Background jobs (saving your work in the browser, time-lapse pictures, checking imported tools) started as soon as the pen left the canvas; they now wait until you really stop — hovering the pen and using the panels count as working.
- The 3D model gets its own layer, "🧍 3D model": move the layer to put the model in front of or behind your drawing, hide it with the eye, fade it with the layer opacity. Delete the layer to remove the model.
- 3D model with the mouse while posing: right-drag (or Alt+drag) turns the view around it, the wheel zooms, middle-drag (or Shift+drag) moves it. Left-drag still poses.
- Fixed: importing some tools (such as gradients) stopped with an error at the end of the import.
- Fixed: saving no longer waits for a time-lapse picture.
- New website: the real app opens right inside the home page ("Try it in this page") and full screen on the new Studio page, with the animation videos in one player (website redesign by sershoks).

## 3.1: blend and mixing brushes on the graphics card
- Blend, Finger tip, Blur and colour-mixing pens (such as an imported "Sketch pen") now paint on the graphics card when the device can: big brushes on big pages stay smooth (a size 300 blend brush needs about 7× less work from the processor). Same look as before.
- If a device cannot use its graphics card for this, Sketchforge switches back to the processor by itself. You can also turn it off: View › Graphics card for blend / mixing brushes.
- The speed test that runs before every release now checks every brush tool of the palette on a big page, not only the mixing tools.

## 3.0: Sketchforge 3.0.1, smooth mixing and blend tools on big pages
- Fixed: colour-mixing pens (such as an imported "Sketch pen") and the Blend, Finger tip and Blur tools lagged behind the pen on big pages, especially zoomed out. Each dab of these tools is now plain number math instead of about ten small canvas operations: 3–6× faster, with the same look (smudging red into red no longer leaves dark streaks).
- Big pages: while you paint with these tools, the changed area is shown in small tiles over the layer, and the layer itself is written once when you lift the pen (the browser no longer re-sends the whole page-size picture to the screen on every frame).
- A new speed test runs before every release and fails if one dab of these tools gets slow again.

## 3.0: Sketchforge 3.0, a new look and big new tools
- New clean "Studio" interface: calm dark colours, rounded buttons, quiet panel titles, sliders that show how full they are, a darker canvas area so the page stands out. Every tool and menu is where it was, and Custom P themes still repaint all of it.
- Smart colouring: the Fill tool closes small gaps in your lines (Close gaps), and 🎨 Auto-flat colours puts a flat colour in every closed area on a "Flats" layer under the line art.
- Perspective with 1, 2 or 3 vanishing points: place and drag the points, a horizon line, and strokes that follow the direction you start in.
- Vector ink layers (Layer › New vector layer): erase a line up to where it crosses another one, bend lines, change their thickness, smooth or delete them after drawing.
- Lip-sync from sound (Animation › 👄 Lip-sync from sound…): mouths that move with the voice, made from your swap drawings. Exported MP4 / WebM videos now include the sound.
- Comic text: vertical manga text, comic font families, line spacing, and balloons (oval, rounded box, cloud, thought, spiky shout) that fit the text by themselves.
- 11 new effects in the Filter menu: hue / saturation / brightness, brightness & contrast, duotone, light leak, lens flare, neon edges, pixel art, cartoon, pencil sketch, old film and VHS.
- On phones and tablets the ✨ Ask button can be dragged anywhere, or hidden (View menu). "Sign in" becomes a small 👤 button on small screens.
- New tutorials for all of these (Help › Tutorials).

## 2.13: checked and polished
- A full check of the app: every menu command (278) was run, with and without pressing OK in its window, plus the complete test suite, the website pages and phone screens.
- Fixed: on phones the floating ✨ helper button covered the start screen's Account button and the Pages panel's ＋ New page button.
- Fixed: on phones the Pages panel covered part of a manga page; Fit now leaves room for the panel.
- Faster: in a long manga / comic book, a stroke now redraws only its own page's thumbnail in the Pages panel (it redrew every page).
- Fixed: after importing tools, the tool tuner's message replaced the import summary; tuning after an import is now silent (ⓘ shows the result).

## 2.13: smooth imported tools, a tool tuner, 3D model on the canvas
- Faster: colour-mixing and blending brushes (many imported Clip Studio tools such as "Sketch pen", and Blend, Finger tip, Blur) no longer read the layer back from the graphics card on every dab: they paint on a copy in memory and update the layer once per screen frame. No more lag or freezing with them, and they keep their own spacing, so they look like the original tool again.
- Faster: watercolour brushes no longer freeze when you lift the pen (the wet edge is made by the graphics card on a small copy).
- New: the tool tuner. When you import tools (and after every update) Sketchforge test-draws each one in the background, and if a tool is slow on your device it makes it lighter for the engine (fewer dabs or spray particles with the same build-up of ink) — only when the test stroke still looks the same. The tool's own settings never change; ⓘ shows what was tuned. A tool so heavy that no lighter version looks the same draws with a light stand-in while the pen moves, and the stroke is drawn again at full quality, from the exact same path and pressure, the moment you lift the pen — no lag while drawing, and the finished stroke looks exactly like the tool. Add-ons › ⚡ Tune imported tools runs it again.
- Pen pressure: Blend, Finger tip and Blur blend harder when you press harder, Gouache, Acrylic and Impasto cover more, and the Snap eraser gets thinner with a light touch.
- 3D model: no more small control window. Drag the model from the 3D panel onto your drawing (or tap it) and pose it right there; it stays on the canvas while you draw, change tools or layers (it used to disappear). Picking a drawing tool lets you draw over it; ✋ Pose 3D model on the canvas poses it again; ✕ hides it. Closing the 3D panel keeps the model.

## 2.13: tutorial fix
- Fixed: in the Make an animation tutorial, the "Animation mode" card talks about the timeline, so it now lights up the timeline (it showed the Drawing / Animation buttons).

## 2.13: a start screen and a Pages panel for manga
- New: the start screen (File › 🏠 Start screen). Start a new illustration, manga / comic, animation or webtoon, or open a file; Continue drawing shows the files you have open and your recent files with pictures (click to reopen); What's new in this version, tutorials and videos, tips, and the newest shares from the community. The desktop, Android and iPad apps (and the installed web app) show it when they start; tick "Show when Sketchforge starts" to choose.
- New: the 📖 Pages panel for manga and comic files: every page as a picture on the right of the canvas, ＋ New page as many times as you like (new pages keep the panel borders and print guides), click a page to open it, move, duplicate or delete pages. It opens by itself with a manga / comic file and closes when you switch to another file; Window › Pages panel turns it off.
- Manga / comic files stay in the Drawing workspace (pages are not animation frames), and the file now remembers that it is a manga / comic.

## 2.13: auto-save, video tutorials, new rig tutorial
- New: auto-save — every 5 minutes, when you are not drawing, your file saves itself (File › ⏱ Auto-save on / off, and settings for the minutes). In Chrome, Edge and the desktop app, File › Save asks once where to save and then keeps that same file up to date; in the Android / iPad app it saves to Documents/Sketchforge; elsewhere it keeps a copy in the app (reopened next time). The status bar shows when it last saved.
- New videos: ▶ Rig like Spine and ▶ Swap drawings (Help menu, the first card of each tutorial, and the website).
- The Rig a character tutorial is updated for the new bones: main part, skeleton tree, linking, joints, hair & cloth bones, posing and animating.

## 2.13: hair & cloth bones that bend and flow
- New: Bone group › Hair & cloth (also Animation › 〰 Hair & cloth bones): click points along long hair, a cape, a skirt, a tail or a ribbon, from where it is attached to its tip. When the body moves or turns, the drawing bends along these bones — it lags behind, swings, bounces and settles, like in Spine. Settings like Spine's physics: inertia, strength, damping, mass, gravity, wind and mix, plus ready settings (long hair, cape, skirt, ribbon, tail).
- New: pose and animate the hair & cloth bones yourself: Hair & cloth › Pose bones (or Bone: pose) — drag a bone point to turn that bone; the first bone is the main bone fixed to the part and every bone after it follows. Each pose is a key on that frame, the bones move smoothly between keys, and gravity / physics still play on top.
- New: Skeleton tree in every Bone tool (like Spine's tree): the ★ main part at the top and every part under the part it follows, with its hair & cloth bones (〰) and gravity (🌬); click to pick a part, ★ Make main part (only one), and a ★ label on the canvas.
- New tutorial: Help › Tutorials › 🦴 Rig like Spine (step by step): main part, what follows what, hair & cloth bones, physics settings, pose and play.
- New: Animation › 🧝 Hair & cloth practice model: a character with long hair and a cape that already have bones — press Play and watch them flow, then try the settings.
- The bending shows on the canvas, when playing and in every export; your drawing and keyframes are never changed (you draw the hair straight, as it rests).

## 2.13: advanced tool setup and better stroke quality
- New: Tool Property › ▸ Advanced setup for every brush, pen, pencil and airbrush (built-in and imported): quick setups (✒ Crisp ink, ✏ Soft sketch, 🖌 Painterly, ☁ Airy), the pen pressure curve, minimum size and opacity, thin start / end and fade, spacing and rotation for picture tips, colour change per dab and the tool's blending mode.
- New: ↺ Reset this tool brings a tool back to its first settings.
- New: Stroke quality (in Advanced setup, for all tools): Best gives smoother, denser strokes; Fast draws fewer dabs for slow tablets and phones; Normal is the usual balance.
- Fix: a tool with a thin start but no start size drew nothing.
- New: the paper layer is locked in every new file, so you never paint on it by mistake (unlock it any time with the 🔒 on the layer).
- New tutorials: Make a manga page, Two-colour brushes, Advanced tool setup, Main part & gravity bones, Face sliders, Pose the 3D model (Help › Tutorials).

## 2.13: smoother special blend modes
- Faster: layers with a special blending mode (Linear burn, Add (Glow), Divide, Hard mix…) no longer recompute the whole page after every stroke: the layers below are kept ready, only the area you just drew is redone, and nothing is redone when you draw on another layer.

## 2.13: manga page setup
- New: File › 📖 New manga page… (also in the Manga menu): pick the page (phone / web, manga B5 or A4 print at 350 dpi, square, webtoon strip) and a panel layout (1, 2 or 3 panels, 2 × 2, 2 × 3, classic 5-panel manga, 4-panel strip), the space between panels and the border width. The page comes with print guides and the layers Colour, Tone, Ink, Text & balloons and Panels, with Ink ready to draw on.

## 2.13: a tutorial for every tool
- New: Help › Tutorials › Every tool: a tutorial for each tool group (Pen, Sketch, Brush, Eraser, Blend, Liquify, Airbrush, Decoration, Manga tone, Shading pens, Bone, Fill, Gradient, Selection, Move, Figure, Ruler, Frame, Balloon, Text, Navigate…) with a step for every tool: what it is for, and a Try it button that uses it on a practice page. Tools you import (and every tool added later) get their own step automatically.

## 2.13: gravity bones and a main part
- New: Animation › 🦴 Make main part: the selected part (e.g. the body) holds the character — every free part follows it, so moving or turning it moves everything.
- New: Animation › 🌬 Gravity bone…: hair, cloth, a tail or ears swing by themselves when the part they hang from moves or turns, lag behind, bounce and settle — like secondary motion in rigging apps. Soft ↔ stiff, bounce and gravity are adjustable; playback and exports show it; your keyframes are not changed.

## 2.13: two-colour brushes
- New: brushes with two colours: the main colour inside and the sub colour (the second colour square) outside — as a clean outline, or as a soft glow like a neon light. Two new tools in the Pen group: Outline marker and Neon glow pen. Any round brush can do it: Tool Property › Two colours (and in the brush editor ⚙), with the outline width / glow size.

## 2.13: pose the 3D model like a pro
- New: in the 3D model, pointing at a body part lights it up blue; clicking it turns it red and shows red, green and blue rotation rings at the joint — drag a ring to turn the part around exactly that axis (fingers get small rings too). Dragging the part itself still moves it.
- New: a floor grid and a soft ground shadow under the model (Look › Floor grid / Ground shadow; the grid never goes into "Place on new layer").
- New: in Pose on canvas, the bar floats above the model's head, with Front / Side / Back views, zoom in / out, reset camera and a button to show or hide the rings.

## 2.13: profiles, a Shared page, likes and reshares
- Website: a new **Shared** page holds everything people share. Choose 🎨 Shared art (pictures, time-lapses) or 🖌 Shared tools (brushes, Clip Studio tools, themes), sort by newest, most liked or most downloaded, comment and download.
- Website: when you share, you say who made it — "I made it myself" or "I took it from somewhere else" with a credit. Every post shows it.
- Website: 👍 like, 👎 dislike and 🔁 reshare on every post (a reshare shows on your profile with the original author's credit).
- Website: **profiles**: click a name to see the person's profile and everything they shared; on your own profile you edit your name, picture, bio and link.
- Website: Community is now for reviews and ideas, with links to Shared and your profile.

## 2.13: ✨ Ask talks with you, reset, faster imported tools
- New: ✨ Ask has a real conversation: say hi and it says hi back and asks what you want to do; "I need help" → it asks what kind of help, with buttons to tap; after an answer it asks "Did that help?" — "yes" does it, "no" or "more" shows other ideas; "something is not working" asks what happens (lag, pen pressure, lost drawing…) and gives tips. 🔊 reads the answers aloud, 🎤 lets you ask with your voice. Still free and offline.
- New: Edit › Reset Sketchforge to defaults… (also in Help) puts every setting back and removes every imported tool, custom brush, theme and colour set. Your drawings and your account stay.
- New: every imported tool reacts to pen pressure: a tool saved without pressure now gets pressure → size automatically (you can turn it off in ⚙).
- Faster: colour-mixing tools (many imported Clip Studio tools) make far fewer dabs per stroke and read the layer once per dab instead of 4–5 times — about 4× faster.
- The website has a new black and neon-blue look.
- Fixed: Community uploads were refused by the online storage rules ("new row violates row-level security policy").

## 2.13: no more lost layers on big pages
- Fixed: on big pages (and most of all on iPad), drawing got slower and slower and the page could reload by itself, wiping what was drawn and texture layers. Each undo step kept two full copies of the area the stroke touched (30 big strokes = about 2 GB of picture memory, far over the iPad browser's limit). Now each step keeps one copy, and the undo history has a memory budget (smaller on iPad and phones; the oldest steps go first).
- Faster: the helper pictures behind the onion skin, the selection outline and some brushes now take memory only while they are used (about 175 MB less on an A4 page), and strong anti-aliasing only works on the stroke's area instead of the whole page.

- Fixed: after an update, the website could keep an old copy of its files (sign-in did not show up). Every website file now carries the version number.
- New: the website's Community page (also Help › Community in the app): share your art and time-lapse videos, share and download brushes, tools and themes, comment on them, and post reviews and ideas with a star rating. Every post shows the author's name and the date. Everyone can look; posting needs a free sign-in.
- Accounts are switched on: sign in with Google or GitHub on the website and in the app (cloud drawings, settings on every device, the Community).
- The new icon is now also the logo in the app's menu bar and on every page of the website.

## 2.13: clipping you can see
- Clipped layers now show in the Layer panel: the clipped layer is smaller and moved to the right, with a ↴ arrow to the layer it clips to, and both have a purple mark.

## 2.13: a new app icon
- New: in the Layer panel, next to ＋ New layer: a Clip to layer below button (the layer only paints where the layer below has paint, for colour and shading inside the lines) and an Add layer mask button. They light up when the active layer is clipped or has a mask.
- New: the Sketchforge icon: a pen forging on a glowing anvil, with film strips (on Windows, Mac, Linux, Android, iPad, the web app and the website).
- The website shows swap drawings and face sliders.

## 2.13: swap drawings tutorial
- New: Help › Tutorials › 🔁 Swap drawings (practice), also in the Animation menu. A practice file with two drawings of the same girl (calm and excited): add them to the swap bar, swap them on any frame, update everywhere, play. Each step has a Show me button.

## 2.13: swap drawings and face sliders
- New: swap drawings in animation: open hand ↔ closed hand, eyes open ↔ closed, any mouth shape. In the Animation workspace the 🔁 Swap bar above the timeline keeps each layer's drawings: draw a version and tap ＋, then tap a drawing on any frame to swap it in. The frame keeps its position, rotation, bones and tweens. Alt+] / Alt+[ = next / previous drawing; ⟳ Update everywhere copies an edited drawing to every frame that uses it; right-click a drawing to rename or remove it. Saved in the .sketchforge file.
- New: face sliders, Live2D-style (Animation › 🙂 Face sliders). Draw a face, drag a box around each eye, the mouth and the brows, then move the sliders: Eye open / closed, Mouth open, Smile, Brow up / down. Each frame where you move a slider becomes a face key, and the frames between two keys are made for you, smoothly. 👁 Blink here makes a whole blink in one tap. Works when the face is drawn on the skin (the skin colour fills in). You can choose the colour inside the mouth. Saved in the .sketchforge file.

## 2.12: every blending mode, and a welcome from the mascot
- New: all 28 layer blending modes in the usual order: Linear burn, Subtract, Glow dodge, Add, Add (Glow), Vivid light, Linear light, Pin light, Hard mix, Darker color, Lighter color and Divide join the others ("Luminosity" is now called Brightness). They look the same on screen, in exports, when merging layers, with the eyedropper and in Photoshop files.
- Fixed: the layer list did not show the new blend mode name after changing it.
- New: ✨ Ask teaches painting and animation: 29 step-by-step lessons (sketching, line art, proportions, hands, faces, perspective, colour harmony, values, blend modes, cel and soft shading, light, skin, hair, eyes, watercolour, painterly, backgrounds, manga pages, animation principles, bouncing ball, walk cycle, mouth shapes, cut-out rigs, layer setup, finishing), each with buttons to the tools that help. Ask a question ("how do I shade skin?") or tap 📚 Learn.
- New: the Sketchforge mascot welcomes you with an animation on the first start and when a new version starts, just before What's new (tap to skip; Help › Play the welcome animation).

## 2.11: your colours, paper and brushes
- New: the update history. What's new (Help › What's new in this version) shows the newest update first, then every earlier update with its date and time; tap one to read it. The website shows it too.
- New: the Mac app is back (Apple Silicon and Intel .dmg), and the iPad test app (.ipa) is built with every release.
- New: an iPad / iPhone test app (.ipa, unsigned) with every release, to install with AltStore or Sideloadly and your Apple ID (works 7 days, then install again). Saved files appear in Files › On My iPad › Sketchforge. The Home Screen web app still works as before.
- Faster drawing, most of all on iPad and big pages: the pen position is measured once per frame instead of on every pen event; a stroke no longer copies the whole picture when it starts (only erasers and blending brushes need it); textures, selections and erasers work on the stroke's area only; the blur tool is about 25× faster; watercolour edges are made from a smaller copy; time-lapse and auto-save wait until you stop drawing.
- Fixed: Apple Pencil pressure on iPad. When Safari sends the Pencil without pressure, Sketchforge reads the Pencil's force sensor directly; in-between samples without pressure take the pen's real pressure. The Pencil no longer opens the magnifier or selects text on the canvas. View › Pen pressure & touch shows where the pressure comes from.
- Fixed for iPad / iPhone: older iPad Safari (before iPadOS 15.4) can now open every window of the app. If the app ever cannot start on a device, it shows why, with a Repair & reload button (instead of a blank page).
- Website: new section about Clip Studio tools, the brush editor, colour sets and paper; clearer iPad steps and help.
- New: make an imported Clip Studio tool match. ⓘ › ⚙ Adjust opens it in the brush editor with a list of what Clip Studio does differently; tune it with the live preview (pressure, tilt and speed curves too). Everything the import translated is kept.
- New tutorial: Help › Tutorials › Clip Studio tools & your own brushes (and ✨ Ask knows about it).
- New: colour sets. Keep as many sets of favourite colours as you like, each with its own name (Color panel: ＋ adds the main colour, ⋯ › New colour set…, right-click or long-press to remove, export / import, GIMP palettes too).
- New: colour history. The colours you painted with stay below the sets, even after a restart.
- New: paper texture for new files (drawing paper, watercolour, rough, canvas, charcoal…) with paper colour presets (cream, kraft, black…). Brushes can pick up the paper grain. Change it any time: Layer › Paper colour & texture….
- New: the brush editor. Create your own brush or change any brush with every setting: tip pictures (or the drawing on your layer), angle, thickness, rotation, pressure curves, thin start / end, spray, colour change, colour mixing, watercolour edge, texture, blending mode. Live preview. Share brushes as .sfbrush files.

## 2.10: more Clip Studio settings work
- New: thin end. Tools with a thin start / end in Clip Studio now get thinner at the end of the stroke too (and fade in / out when the tool fades opacity).
- New: pen tilt and drawing speed change size and opacity through each tool's own curves; random size and opacity per dab use the tool's minimum.
- New: saturation and brightness change per dab, rotation by pen pressure, "at least 1 px", density that follows spacing, stronger texture grain, post correction.
- New: colour mixing brushes keep their paper texture.

## 2.10: Clip Studio tools translated setting by setting
- New: a tool translator. Every imported Clip Studio tool is read setting by setting, and ⓘ at the bottom of the Sub Tool panel shows what became of each one (✓ same, ≈ close, ✗ not in Sketchforge yet). Settings Sketchforge does not use yet are remembered, so you can see which ones your tools rely on.
- New: colour mixing. Brushes with Clip Studio colour mixing pick up the colour under them and mix it with the brush colour (amount of paint, density, colour stretch).
- New: each tool's own pen pressure curve and minimum size / opacity are used, so pens feel like they do in Clip Studio.
- New: a tool's own blending mode (Multiply…), spray area + particle size + bias, tip angle, random rotation, tip thickness, texture angle, brightness and contrast.
- Fixed: pen pressure was read from the wrong place in .sut files, so some tools ignored pressure.
- Fixed: imported tools started every stroke thin even when the tool does not do that. Only tools that switch on a thin start for size get it now.
- Fixed: decoration shapes no longer turn randomly unless the tool says so; better group choice (brush / pen / pencil / decoration).
- Tools imported before 2.10: import the .sut files again to get the new translation.

## 2.9: Clip Studio tools work like they should
- Fixed: imported Clip Studio gradients all came out as main → sub colour. They now keep their own colours (every colour stop and its position).
- Fixed: brush tips and textures stored as materials inside the .sut file were ignored, so many brushes drew as plain round brushes. They are read now, at their real size (hatching pens, decoration brushes, textured line art, watercolour paper).
- Fixed: tip pictures are read like in Clip Studio (dark = ink, white = no ink), so shapes such as hearts show up instead of a grey blob.
- Fixed: a colour change that is switched off in the tool no longer adds random colours.
- Hatching pens go to the Shading pens group by themselves.

## 2.9: easier layers and a fresh start on new installs
- Installing the app (Windows / Mac / Linux installer or a new Android APK) starts with default settings; your work, drawing library and imported tools are kept. Automatic updates keep your settings.
- Every layer has a ⋯ button: move it to a folder, colour it… (works with a finger, no right-click needed). A folder's ⋯ has "Put the selected layer here".
- New folder with no layer ticked makes an empty folder ready to fill.
- Fixed: with many tools, the Sub tool list squeezed them thin. Tools keep their size and the list scrolls.

## 2.9: rig with the Bone tool
- New 🦴 Bone tool (in the tool palette, after the Shading pens). Click a part, then click the part it follows: they are linked and the joint goes where they touch. Or drag from a part onto its parent. Drag any dot to move a joint. Alt+click frees a part.
- Sub tool Bone: pose: drag a part to turn it around its joint, everything attached follows. On the timeline each pose makes a keyframe.
- The rigging tutorials (and the fox practice) now use the Bone tool.

## 2.9: layer folders, tick boxes and colours
- Every layer has a tick box: tick as many as you want, then put them in a folder, colour them, show / hide or delete them together.
- Folders: open / close, hide the whole folder, rename, ungroup. Drag layers onto a folder to move them in.
- Colour labels for layers and folders, with preset colours and your own colours (remembered).

## 2.9: all your Clip Studio tools
- Import Clip Studio tools of every kind, not only pens: pencils, brushes, airbrushes, decoration brushes, erasers, blend tools and gradients. Each one goes by itself to the right tool group and stays there.
- Decoration brushes keep all their shapes, scatter, random rotation and colour changes; shapes in colour keep their colours.
- Import many at once: several .sut files, a .zip of tools, or a whole folder (Add-ons menu, the + of the Sub tool panel, or drop them on it).

## 2.8: learn to rig with a fox
- Help › Tutorials › 🦊 Rig the fox: a practice file with a fox (art by bluegi), every body part on its own layer. Step by step: put the parts together, link them with bones, place the joints, pose, animate with keyframes and tweens, play. Each step has a "Show me" button.
- A 1-minute video of the same steps, in Help › ▶ Video: rig a character and on the website.

## 2.8: new 3D characters (VRoid)
- The 3D panel's man and woman are new VRoid characters with a full skeleton: every finger and better bending at the shoulders, elbows, knees and hips. Models by bluegi.
- They are grey mannequins by default, with the eyes and brows still visible. 3D panel › Colours › Original colours shows their colours.
- Load VRM… (or the "My VRM…" button) poses your own VRoid Studio character with the same tools: poses, hand poses, drag to move, body shape.
- The previous grey mannequin is still there: Model › Simple mannequin.

## 2.8: pose the 3D model right on the canvas
- 3D panel › ✋ Pose on canvas: click or touch any body part on the big model over your drawing and drag it. Move: the hand, foot or head follows your finger and the arm or leg bends. Rotate: turn that joint. Drag the hips to move the whole body, drag empty space to turn around the model.
- A small bar on the canvas shows which part you hold and switches Move / Rotate. Done goes back to drawing.

## 2.7: smoother light pressure (Apple Pencil, pen tablets)
- Fixed: drawing slowly with light pressure, the line trailed behind the pen tip. It now follows the pen right away.
- Fixed: with some pens (Windows Ink tablets, Apple Pencil), the start of a light stroke was lost because the first touch reported no pressure. The line now starts exactly where the pen touches down.
- Light touches now give a clearer line: the default pressure response is softer. Pen pressure & touch › Soft / Normal / Firm still lets you choose.

## 2.7: perfect shapes and quick colour picking
- Draw a circle, line, square or triangle and keep the pen or finger down for half a second at the end: it becomes a perfect shape with the same brush (circle, ellipse, straight line, corner line, arc, triangle, square, rectangle, polygon). Lift to keep it, undo to get your own stroke back.
- Touch and hold (or click and hold with the mouse) on the drawing: a circle shows the colour under your finger and it becomes your colour. Move to pick another one, lift to keep it.
- Both can be turned off in the View menu.

## 2.7: import pictures and sound
- File › Import image… (Ctrl+Shift+O): PNG, JPEG, WebP, GIF, BMP, TIFF, SVG, ICO, AVIF and more, on a new layer, fitted to the page.
- Several pictures or an animated GIF become animation frames on one layer.
- File › Open… opens a picture as a new page of its size. Drop pictures on the canvas, or paste a picture copied in another app (Ctrl+V or Edit › Paste image from clipboard).
- File › Import sound / music… (MP3, WAV, M4A, OGG, FLAC…) and File › Import video… are now in the File menu.

## 2.7: effects with live preview
- New effects in the Filter menu: glow, drop shadow, outline (border), bloom, extract line art (trace a photo), emboss, halftone dots, oil paint, vignette, chromatic aberration, glitch, twirl, pinch / bulge, wave / ripple, grayscale, sepia.
- Every filter and effect now shows the result live on the canvas while you move the sliders.

## 2.6: your picture around the page
- 🎨 Custom P › Colours › Pictures: "Around the page" puts your own image in the area around the drawing (where you draw), besides the whole app background, panels, menu bar, tool palette and timeline.

## 2.6: easier updates
- When a new version needs a new installer, a popup offers "Download update": install it over the old app, no need to uninstall, your drawings and settings stay.
- After updating, a "What's new" popup lists what changed and what was fixed (also in Help › What's new in this version).
- Fixed: a new Android APK could not be installed over the previous one ("App not installed"). Android versions are now signed with the same Sketchforge key every time. One last time only: uninstall the old Android app before installing 2.6 (save your drawings first).

## 2.5: smoother drawing, less lag
- Fixed: on phones (and big pages) circles came out as polygons with straight sides. Strokes now follow a smooth curve through every point of your finger or pen, even when the device is busy.
- Fixed: lag while drawing. The time-lapse took a full-size picture after every stroke (over a second on a big page); it now records at screen size, when the app is idle. Remembering your work now saves in the background, never in the middle of a stroke. Each stroke no longer clears two full-size buffers.
- The stabiliser works on the smooth curve, so fast strokes keep their shape.

## 2.5: ✨ Ask on phones and tablets
- Fixed: the ✨ Ask helper was hidden on phones. It is now a round ✨ button in the corner on phones and tablets, and opens as a large panel.

## 2.5: pictures in 🎨 Custom P
- Colours tab › Pictures instead of colours: your own image behind the whole app, or on the side panels, menu bar, tool palette or timeline, with a "Darken pictures" slider so text stays readable.

## 2.5: manga tones and shading pens
- New Manga tone tool: dot tones 10 / 20 / 30 / 50 %, fine and big dots, line, horizontal line and cross-hatch tones, sand tone and a tone eraser. The pattern stays aligned on the page like a real tone sheet, so overlapping strokes never double the dots.
- New Shading pens: shadow pen (solid blacks), hatching brush, cross-hatching brush, stipple pen.

## 2.4.1: public website
- The official website is live on GitHub Pages: https://akarulvm777.github.io/Sketchforge/ — features, downloads for Windows / Mac / Android / Linux, and the web app (iPad: open it in Safari → Share → Add to Home Screen).
- Installed apps check this website for new versions and update themselves.
- The ✨ Ask helper is free and offline for everyone. Accounts / cloud stay hidden until they are switched on (docs/ONLINE-SETUP.md).

## 2.4: animation on one layer
- Draw a whole animation on one layer: drawing on a frame without its own drawing makes a new blank drawing (or a copy, or edits the held one — "Empty frame" in the timeline). Onion skin turns on by itself.
- ＋ New drawing (Shift+→) on 1s / 2s / 3s / 4s; right-click any frame for the timeline menu (new / copy / delete / clear drawing, hold longer / shorter, copy / paste, reverse, tween + ease in / out, insert / delete frame, play range); drag the selected drawing to move it (Alt = copy); double-click an empty frame.
- Play range (shown on the ruler), ping-pong; onion skin settings (drawings or frames, this layer or all, colours, strength).
- Export: sprite sheet, transparent background, play range only.
- The first time you open the Animation workspace Sketchforge asks if it's your first time and offers the animation tutorials (new: "Every animation tool"), with a "Don't ask me again" tick.

## 2.4: 3D model fingers, drag to move, body shape
- 3 bones in every finger: hand poses (relaxed, open, fist, point, peace, thumbs up, grip) and a curl slider per finger.
- Drag a hand, foot or any part and the body follows (elbows and knees bend the right way); "Drag: Rotate joint" keeps the old behaviour.
- Body shape: head, build, shoulders, hips, torso / arm / leg length, hands, feet. Zoom slider, pinch to zoom, size 20–300 %.

## 2.4: updates itself
- The browser / iPad version shows "New version — Reload"; the Windows / Mac app downloads new versions in the background and switches with one click (falls back to the built-in version if an update fails to start); the Android app downloads them into the app. Help › Check for updates.

## 2.4: account, cloud and the ✨ Ask helper
- Sign in with Google or GitHub (☁ Account or the button top right): save / open drawings in the cloud, settings sync between devices, a community library of brushes (.sut) and themes to add or share. Optional: everything else works without an account.
- ✨ Ask: a free helper that works offline. It searches every menu, tool, tutorial and common question (English and French words) and answers with buttons that take you there. It never draws for you — AI is not supposed to steal your job.
- Official website with downloads, features, account page. Setup: docs/ONLINE-SETUP.md.

## 2.3: remembers your last work
Close the app (or the tab) at any time: next time Sketchforge opens every file you had open, on the same tab, frame, zoom and position, with your tool and colours. Files keep their "unsaved" mark until you save them. File menu: "Reopen my last work at start (on / off)" and "Start fresh (close everything)".

## 2.3: installable apps
- Windows installer (.exe), Mac app (.dmg, Apple Silicon and Intel), Android app (.apk) and Linux AppImage, built automatically by GitHub Actions and attached to each release. iPad / iPhone: Add to Home Screen from Safari.
- Phones and small tablets: a ☰ Menu button replaces the menu bar, and Panels opens tool settings, then layers, as full-screen sheets. In the Android app, Save and Export write to Documents/Sketchforge (or open the share sheet).

## 2.3: tutorials
Help › 📚 Tutorials: 14 guided tours that point at the real buttons, with ▶ "Show me" buttons and ✓ marks for finished ones:
- Get started: Welcome tour (offered on first start), Your first drawing.
- Tools & options: Every tool one by one (each tool and its sub tools), All menus and options, Layers & selections, Pen tablet & pressure.
- Features: Symmetry, time-lapse, 3D, multiple files, Photoshop / Clip Studio files, video & sound reference, remembered work.
- Animation & rigging: Make an animation, Motion tweens, Rig a character (bones), Bend a drawing (puppet pins), Reuse drawings.
- Customise: Custom P (walks through every tab), Install the app.

## 2.2: 🎨 Custom P — customise everything
Custom P is now a full studio with 8 sections, all applied live:
- **Themes**: 16 colour themes, 4 layout styles (compact, big touch-friendly, soft rounded, classic square), 🎲 Surprise me, save your own themes, export / import theme files (.sftheme).
- **Colours**: base colours plus every area on its own (menu bar, command bar, tabs, tool palette, tool buttons, selected tool, side panels, panel titles, sub tools & layers, selected layer, timeline, frames, tweens, status bar, buttons, main buttons, text boxes, dialogs & menus, messages) and text, keyframe dots, borders, sliders, scrollbars. Text stays readable automatically.
- **Text & fonts**: 10 fonts or your own font file, text size, bold, letter spacing, panel title style.
- **Layout & size**: interface scale, roundness, border thickness, spacing, icon size, 1–3 tool columns, panel widths, timeline height, tool palette left / right, swap panels, command bar top / bottom, timeline above / below, hide status bar / tabs / command bar.
- **Icons**: colour, selected-tool colour, line thickness, size, replace any icon with any image.
- **Canvas area**: theme / solid / gradient / radial / checkerboard / dots / grid / your image, sheet shadow and border.
- **Cursor**: colour, thickness, centre cross, outline.
- **Effects**: wallpaper behind the app, see-through panels with glass blur, shadows, animations, glow.
- ↺ on every option, "Reset this section" and "Reset everything".

## 2.2: Custom P window
The Custom P window keeps the original look (tabs across the top, colour swatch cards, the icon grid, Reset to default / Done) with all the new options: themes, colours of every part, icons, text & fonts, layout, canvas area, cursor and effects.

## 2.1: rigged 3D mannequins
The 3D panel's male and female mannequins are now real body meshes (from `assets/HumanLowPolyBaseMesh.fbx`), rigged with the same 16 joints as before, in grey. All poses, joint sliders, drag-to-rotate, toon shading and "Place on new layer" work as before; clicking a body part selects the joint under the cursor on the posed body.
The rig is generated offline: `npm install` then `npm run build:models` rewrites `models3d.js` (quantized mesh + skin weights, loaded on demand like `three3d.js`, so it also works from `file://`). If `models3d.js` is missing, the old procedural mannequin is used.
Check the licence of the base mesh before distributing the app.

## 2.1: symmetry drawing
"Symmetry" button in the top bar (or View menu, or Shift+M) mirrors everything you draw. The ▾ opens options: mirror, 4-way mirror, radial and kaleidoscope (2–24 segments), with a vertical or horizontal axis through the canvas centre. Pens, brushes, erasers and figure shapes are mirrored exactly (tips, nib angles and paper texture included), also on moved / rotated layers, and one undo removes the whole stroke. For an axis at any position or angle, use Ruler → Symmetry ruler.

## 2.1: 🎨 Custom P menu
New menu next to Add-ons. Colour modes: Default, Midnight blue, Graphite, Light, Paper, Sakura, Forest, Ocean, Purple night, Sepia, High contrast, or "My colours" (background, panels, text, accent and canvas area, applied live). Icons: replace any icon with any image file the browser can open (PNG, JPG, GIF, WebP, SVG, BMP, ICO…); it is resized to icon size automatically, and × restores the original. "Reset to default" puts colours and icons back. Settings are remembered on this device.

## 2.1: time-lapse per file, workspace recording
- The "REC Time-lapse" button turns recording on / off (remembered); ▾ opens options and export.
- Each file has its own time-lapse: New starts an empty one, it is saved inside the .sketchforge file (optional) and continues when you reopen that file.
- Record modes: **Workspace view** (default: the canvas as you see it, with zoom, pan, rotation, cursor, current tool, brush size and colour), **Whole screen** (real screen recording of the app, desktop browsers and the desktop app; asks permission), **Canvas only** (as before).

## 2.1: multiple documents
- Open as many files as you like: New and Open create a new tab (the empty start tab is reused). Click a tab to switch, × or middle-click to close (asks if there are unsaved changes), drag tabs to reorder, Ctrl+Tab / Ctrl+PageDown to cycle.
- Each document keeps its own layers, size, undo history, selection, zoom / rotation, time-lapse and audio. Copy / paste works between documents.
- Right-click a tab (or Window menu): close others, duplicate, **Move to new window** (the document opens in a separate app window and leaves this one), Open a copy in new window.
- Window → Second view: a floating live view of the current document with its own zoom, rotation and flip; ⧉ pops it out into its own window.

## 2.1: video and sound reference
- Animation → Import video reference… (also Layer menu, or drop a video on the canvas). Two ways to use it:
  - **Reference layer**: a VIDEO layer that shows the matching video frame for every timeline frame and plays with the animation. Adjustable opacity, start frame and fit; it can't be painted on and is never exported. The eyedropper picks colours from it.
  - **Animation frames**: every video frame becomes a frame on a new layer, to trace or paint over (rotoscoping).
- The video's sound can become the audio track; Layer → Add sound / voice… loads any audio file. Both play with the animation.
- Video and sound are kept inside the .sketchforge file (up to 60 MB each); bigger videos can be relinked with Animation → Relink video….

## 2.1: open Photoshop and Clip Studio files
- File → Open (or drop on the canvas) now opens **.psd / .psb** with their layers: position, opacity, visibility, blend mode, clipping; RGB, grayscale and CMYK, 8 and 16 bit. Groups are flattened (their visibility / opacity apply, the group name is added before the layer name), layer masks are applied to the pixels.
- **Save as Photoshop PSD** keeps layers, opacity, visibility, blend modes, clipping and non-English layer names.
- **.clip** (Clip Studio) files open as one flattened picture (the full preview stored inside the file); the .clip format is not public, so separate layers are not available — export PSD from Clip Studio for layers.

## 2.1: pen pressure for every tablet
- Strokes no longer start with a dot or a jump on tablets that report no pressure on the first touch (Wacom / Huion on Windows and others).
- View → Pen pressure & touch: **Calibrate my pen** (draw a few light-to-hard strokes; the app uses the range your pen really reaches — useful for XP-Pen / Huion pens that never report full pressure), Soft / Normal / Firm presets, a live "pressure is working" check, and setup steps for Wacom, XP-Pen, Huion, Gaomon / Veikk, macOS, iPad + Apple Pencil, Surface / Samsung.
- The pen's side button works: eyedropper by default (or move the canvas / nothing).
- iPad: no more text-selection magnifier or callout interrupting Apple Pencil strokes.

## 2.1: reuse drawings in animation
- Animation → Copy drawing / Paste drawing here (Alt+C / Alt+V): copy one layer's drawing to another frame, layer or document as a new keyframe — no redrawing.
- Animation → Repeat frames (cycle)…: repeat a frame range N times (walk / run cycles), on all layers or only the active one.
- Animation (or Window) → Drawing library: save a drawing or a selection once; click it (or drag it onto the canvas) to place it again on any frame, in any document. The library is kept in the browser between sessions.

## 2.1: bone rig (cut-out animation)
- Layer → Bone rig: set parent…: a layer follows its parent layer. Draw each body part on its own layer, link forearm → upper arm → body, and Alt+drag each part's orange pivot dot (Move tool) onto its joint.
- Rotating / moving a part with the Move tool carries all its children; keyframes and motion tweens animate the whole limb. Bones are drawn over the canvas in the Move tool. Parent links are saved in the file. Layer → How to rig a character… explains the steps.

## 2.1: puppet warp
- Move group → **Puppet warp**: click a drawing to place pins on its joints, drag a pin to bend the drawing smoothly around the others (Alt+click removes a pin). The original drawing is kept, so bending again never loses quality.
- Animate it: pose one keyframe, make the next keyframe (K), move its pins, then **Create in-betweens** (tool panel or Animation menu) fills every frame between them. Pins are saved in the file; "Remove pins" restores the original drawing.

## 2.1: every tool checked, brush textures fixed
- An automated sweep now tries every tool in the palette (107 tools: pens, pencils, brushes, erasers, blend, liquify, airbrush, decoration, fill, gradients, eyedropper, selections, auto select, move, puppet, figures, rulers, frames, balloons, text, navigation): each must do its job, undo cleanly and raise no error.
- Fixed: the Text tool's box did not get keyboard focus (typing went nowhere until you tapped it); Ctrl+Enter now places the text.
- Fixed: brush textures washed out to solid colour (Chalk, Oil paint, Impasto, Dry ink, canvas / bristle papers). Textures are now applied to the whole stroke, so the grain stays visible however much you go over it; textured erasers erase in patches.
- New: Tool Property › Paper › Load image… turns any image into a paper texture. Imported Clip Studio brushes (.sut) keep their texture image, density, scale and invert settings.
- Tests: `bash tools/e2e/run_all.sh` runs the whole browser test suite.

## 1.1: built-in Clip Studio pen set
The Pen group now ships with the 11 pens from the user's own Clip Studio "pen" folder (G-pen, Real G-Pen, Mapping pen, Turnip pen, Calligraphy, Textured pen, Milli pen, Felt pen, Rough pen, Flat marker, Dot pen), imported from their .sut files with settings approximated. Check each brush's licence before sharing the app with others.

## 1.0: 3D model panel
Layer -> Add 3D model: posable male / female mannequin (joint sliders, drag a body part to rotate it, preset poses), cube / sphere / cylinder, import .glb / .gltf / .obj, light direction, toon shading, show over canvas as reference, "Place on new layer". Uses a bundled copy of three.js (three3d.js, MIT licence).

## 0.9: visual polish
Calmer colour scheme, uppercase panel headers, rounded menus and dialogs, accent bars on selected rows, softer canvas background.

## 0.8: Sub Tool footer
Buttons under the Sub Tool list: + import (.sut or image), duplicate, delete (imported/duplicated only). You can also drag a .sut file onto the panel.

## 0.7: pen pressure & touch (Apple Pencil / tablets)
Edit-> View menu "Pen pressure & touch...": sensitivity curve, min/max pressure, palm rejection (fingers pan/zoom once a pen is used), two-finger tap = undo, live test pad.
iPad: host the folder (Netlify / GitHub Pages), open in Safari, Share -> Add to Home Screen.

## 0.6: Clip Studio .sut import
Add-ons -> Import Clip Studio brush (.sut). Reads size, opacity, density, hardness, anti-aliasing, stabilisation, pressure on size/density, start taper and embedded tip images. Texture, spray, dual brush, out-taper and colour-mixing settings are not applied.

## 0.5: movable panels + add-ons
- Drag any panel title to float it anywhere, drop it on either side to dock it; double-click a title to collapse. Window menu: show/hide panels, reset layout. Layout is remembered.
- Add-ons menu: import an image as a brush tip (PNG with transparency, or dark-on-white), install a `.js` add-on script (API: `Sketchforge.addBrush`, `Sketchforge.addCommand`, ...).
- Clip Studio's own brush/material files (.sut, .lmtl etc.) are proprietary and cannot be loaded.
