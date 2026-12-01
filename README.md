# Haneul — Chapter 1

A first-person pixel-art adventure / psychological horror game in plain HTML, CSS and vanilla JavaScript (Canvas + Web Audio). No engines, no libraries, no external assets: every sprite, tile, building, portrait, icon and sound is generated in code.

## Play
Open `index.html` in a modern browser (works from `file://`), or serve the folder:

```
python3 -m http.server 8000   # then open http://localhost:8000
```

Add `?debug` to the URL for a chapter-day select on the title screen.

### Controls
| Desktop | Action | Mobile |
|---|---|---|
| W / ↑ | Walk forward | ▲ arrow |
| S / ↓ | Turn back | ▼ arrow |
| A D / ← → | Turn / take side paths | ◀ ▶ arrows |
| Mouse / Tab | Point at / cycle things in view | Tap them |
| E / Space / Enter / Click | Interact, advance dialogue | E or tap |
| F | Phone | ☎ |
| I | Bag (inventory) | BAG |
| J | Journal | JRNL |
| Esc | Pause / close | II |

## Structure
| File | Purpose |
|---|---|
| `js/config.js` | Central config: day length, countdown schedule, sky palettes & order, story days, bombing grid, damage per day |
| `js/render.js` | Canvas scaling, lighting (multiply + additive lights), bloom, particle pool, vignette |
| `js/input.js` | Keyboard + touch joystick/buttons |
| `js/pxcore.js` | Pixel runtime (same architecture as `nxn0.github.io/assets/room-bg.js`): indexed `base`/`frame`/`shown` buffers, every logical pixel a solid B×B block, run-length repaint + dirty-block `blit`, 10 FPS animation programs (clouds, birds, tufts, vines, motes, LEDs, water, fire, people, cars), palette remap for sky stage & time of day, CSS glow overlays for all lighting |
| `js/pxkit.js` | Palette (48 warm keys in ramps) + token-efficient procedural primitives that write palette keys: scanline polys, checker/2×2 dither, banded gradients with checker seams, bevel boxes, rim light, hash speckle, foliage blobs, trees, mountains, perspective streets/rooms, windows, drawn ruin, rubble, casualties, 3×5 font |
| `js/scenes/*.js` | Scene modules (like `room-desktop.js`): per-view layout builders + hotspots, navigation, NPC slots, crowd bands, traffic lanes and animation anchors (`tufts`, `vines`, `motes`, `leds`, `water`, `fires`, `glows`) |
| `js/art.js`, `js/art_props.js` | Pixel primitives, UI icons, sign font |
| `js/character.js` | Character sprite generator (idle/walk/run/interact/eat/sit/sleep/phone/dig), portraits, player |
| `js/environment.js` | Sky, time-of-day ambient light, clouds, birds, weather/ash/embers |
| `js/world.js` | View graph: hotspots, navigation, transitions, crowds/traffic state, people drawn through the pixel runtime |
| `js/npc.js` | Scheduled NPCs, crowds, traffic, Mochi, butterflies, followers |
| `js/dialogue.js` | Typewriter dialogue with portraits and choices |
| `js/clock.js` / `js/countdown.js` | 24-real-minute day; independent bombing countdown |
| `js/quests.js`, `js/journal.js`, `js/inventory.js` | Tasks, evolving journal, bag |
| `js/phone.js`, `js/ypt.js`, `js/messages.js` | Phone UI, YPT (and its hijacked tab), Messages, Pixgram, Photos |
| `js/story.js` | Story director: days 1–7, cutscenes, meadow rules, endings |
| `js/save.js` | localStorage saves + checkpoint (incl. meadow deadline/access) |
| `js/audio.js` | Procedural ambience, generative music and SFX with volume buses |

## Danger
From Day 3 the YPT grid marks the districts the next blast may hit. If you are standing in the targeted district when the timer reaches zero, you die and retry from the last safe point. Story-scripted blasts are never lethal.
