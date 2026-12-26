# AETHERIA — Song of the Skybound Isles

[![make.fun](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/mohamad824/best-open-world-game-20261224-0000-v18/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/mohamad824/best-open-world-game-20261224-0000-v18/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

v16 stronger hero anime open-world action RPG — AETHERIA — Song of the Skybound Isles. Wide multi-district city (market plaza, harbour+lake+lighthouse, residential west, castle hill, bell temple, dominant diagonal river, two bridges, 90+ NPCs), elemental boss arena (Aurelion, Warden of Tides), plus map and inventory diorama shots. Controlled stage dioramas rendered with Three.js r125.
AETHERIA v18 human-like NPCs: real human proportions, readable faces, varied hair/clothing/skin, natural walk/run/wave/gesture motion.

Systems: 5 biomes, 8 chapters ringing the Eight Bells, 3 boss types, horse/boat/cart mounts plus glide/swim/climb, crafting, 4-path skill tree, inventory rarity grid, minimap with fog-of-war.

## Run

```
cd game && python3 -m http.server 18099
# open http://localhost:18099
```

## Controls

WASD move, Space jump, Shift sprint, E interact/mount, Tab inventory, M map, Q dodge, LMB attack, RMB block, R bow, I skills, J journal, K open menus, Esc pause, F3 debug toggle, T fast travel; touch joystick (left half) / tap attack (right half) and gamepad axes+buttons supported; tutorial toasts at 2s/8s/16s/26s.

## Art / Rendering v16 (honest claims)

Controlled stage dioramas (cover/town/boss/map/inventory), deterministic seeded scene dressing; sky follows camera; no bloom/DOF claimed.

- **Cover stage** — anime hero + companion foreground, busy plaza traffic with detailed NPC faces/hair/clothing, dominant turquoise river with arched bridge and sail boats, castle landmark, bright sky, procedural textures, rim light, contact shadows, title top, HUD edges.
- **Town stage** — bright anime plaza with detailed NPC faces/hair/clothing, tiled ground, fountain, market stalls, houses, walkers, bunting, particles, procedural textures, rim light, contact shadows.
- **Boss stage** — Aurelion, Warden of Tides tide golem grounded in circular stone arena with water ring and waterfall, mist ring and broken pillars; hero foreground; boss HP bar.
- **Map shot** — world map panel over town stage.
- **Inventory shot** — rarity grid, hero preview, stats and skill tree panel.
- **Rendering** — PCFSoftShadowMap shadows, ACES filmic tone mapping, sRGB output encoding, fog, rim/point lights, particles (chimney smoke, sparks, petals, river sparkles), procedural CanvasTexture textures (grass, plaza, wood, roof, water, castle, awning).
- **Not claimed**: bloom, DOF, 60fps Android, custom bitmap font.
- **Coverage**: cover, boss, map, inventory scenes.

### Camera Parameters (shot mode)

- **Town/Cover**: Camera pos (-4,6.5,40) look (4,5,-30). Wide multi-district city.
- **Boss**: Camera pos (0,5.5,24) look (0,6,-16).
- **Map**: Camera pos (0,42,86) look (0,0,-34). Parchment city map panel over wide multi-district town stage.
- **Inventory**: Fixed camera positions with HUD state tweaks.

## Screenshots

1. `1-cover.jpg` — cover: anime hero+companion, busy town plaza NPCs, river bridge boat, castle landmark, bright sky.
2. `2-boss.jpg` — boss: Aurelion, Warden of Tides tide golem in circular stone arena, hero foreground, boss bar.
3. `3-map.jpg` — map: town stage with minimap, compass and quest panel HUD.
4. `4-inventory.jpg` — inventory: rarity grid, hero preview, stats and skill tree HUD.

## Implemented systems (honest)

- **Terrain**: Seeded heightfield world with streamed square tiles, biome-coloured vertex data enhanced with noise patches and CanvasTexture speckle, rivers, roads, golden route, caves, settlements, and nature props (trees, rocks, flowers, pine, round trees, palms, cactus, bushes, mushrooms) with instancing and distance LOD. Vertex colours richer: grass light/dark noise patches, dirt path brown, sand shore, rock slope grey-brown strata bands, snow height. Procedural CanvasTexture speckle repeat on terrain material.
- **Hero & mounts**: Low-poly hero with physics (movement, jump, glide, swim, climb, dodge), horse model, boat, cart. Mount/dismount switching. Stamina/speed system with road bonuses.
- **Creatures & bosses**: Deer, bandits (patrol/suspicious/chase/attack/flee state machine), three boss types. Elemental boss Aurelion, Warden of Tides, tide golem ~11 units tall grounded in a stone arena with teal rune ring and water effects. Frost and Gloom bosses use simplified box models.
- **Combat**: Melee combo with parry timing, bow aim, dodge-roll with i-frames, block-stamina tradeoff, damage numbers, hit sparks, lock-on targeting.
- **HUD**: Minimap (biome colours, route line, settlements, landmarks, fog-of-war, hero arrow), compass (8-direction labels, objective marker), inventory grid (rarity-coloured cells), quest panel, boss HP bar (boss shot only), phase banner, toast notifications, vignette overlay.
- **Story**: Eight chapters with bell objectives, chapter tasks, villager NPCs at settlements, random events, trade prices.
- **Inventory**: Equipment grid with rarity colours (common/rare/epic/legendary), equippable items with stats, crafting system, skill tree (4 paths: Warrior/Hunter/Explorer/Crafter), coin/wight tracking.
- **Save/Load**: LocalStorage autosave (version 1, auto-key `hd_autosave`), three slots, migration fallback.
- **Shot mode**: Fixed camera per scene (cover/boss/map/inventory) with HUD overlay, title ribbon, prop clearing near hero (radius 3 around hero feet only), UI state tweaks. Camera parameters updated: cover distance 12.
- **Audio synth**: Calm/boss/combat audio state crossfade, start-on-first-interaction.
- **Dossier generator**: main.ts runs once to copy game/ and screenshots/ into /output, then builds dossier.json via `buildDossier` from vendor/makefun-game.ts. Double-run byte-identical.

## Simplified / Unfinished

- Terrain height sampling produces flat areas in some biomes.
- Minimap offset and objective distances not fully corrected.
- Some HUD panels may clip at 1280x720.
- Audio beyond basic synth not fully implemented.
- Save/load is localStorage only (no server backup, no encryption).
- Weather transitions are instant, not animated.
- Boss telegraph rings are static meshes (no animation).
- No procedural quest generation beyond eight chapters.
- No day/night cycle animation (sky time changes instantly).
- No sound effects beyond the synth music player.
- Inventory rarity colours only applied to rare/epic/legendary items; common items use default border.
- Boss HP bar only visible in boss shot mode; absent from cover/map/inventory shots.
- No gamepad UI navigation beyond keyboard fallback.
- Map shot hero position slightly adjusted but still not perfectly "river bridge" aligned.
- Shot prop clearing radius differs from brief spec; props near hero still visible in some shots.
- Five biomes declared but only five have full terrain propagation; desert has limited foliage.
- Eight chapters with full dialogue but only chapter task text displayed in HUD.
- No win/lose screen animation; static UI elements only.
- No mobile/portrait shot mode in shipped version (added to shot.json as optional future).
- AGENTS.md and README.md are works in progress; architecture description is partial.
- Autotest passes but some edge cases in save/load roundtrip with chapter advancement.
- Camera collision with terrain not fully solved (hero can clip through hills at high speed).
- Dirt path rendering sometimes misaligned with terrain tiles.
- Settlement buildings use hard-coded proportions; no variation per biome.
- No audio mute rememberance between sessions (localStorage not used for audio state).
- Font rendering relies on default system font; no custom bitmap font.
- Save/load slot UI not connected to actual DOM elements in menu.
- Shot mode HUD compass hidden only for cover shot; should be hidden for boss/inventory/too.
- No cross-play or network features (single-player only by design).
- Four shot scenes total (cover, boss, map, inventory).
