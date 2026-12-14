# BREAKPOINT • City Tour

[**Play Breakpoint in your browser**](https://lolacio.github.io/breakpoint/)

A browser game prototype. The standalone index.html has all code and assets embedded. Open it in a WebGL 2 desktop browser to play locally. On an iPad, open the game link above in Safari. No network calls are made during gameplay. 

## First minute

Use the left stick or WASD to move. Drag the scene to turn. Tap or click a visible surface to hit that point. Tap the fist or press F to hit the ring. The ring can assist with nearby props when no surface is in reach at the center. Strike the timber crates ahead. Each hit that dents or removes material pays immediately. The first contract awards an extra $200 for six damaging hits. Open a Mixed crate for $150. Use the backpack to manage abilities. Look up while moving forward to climb once flying.

| Action | Touch | Keyboard |
| --- | --- | --- |
| City map | Map icon or street name | M |
| Arm charged strike | Lightning bolt | Q |
| Jump | Up arrow | Space |
| Fly with Flight equipped | Double jump | Press Space twice |
| Land | Jump while flying | Space |
| Crates | Orange crate button | C |
| Abilities | Backpack | B |
| Settings or resume | Gear or close | Esc |

Settings include Golden hour, resolution, sound, automatic repairs, cash collection and duplicate upgrades. Auto-open starts off and spends game currency only when enabled. Attacking always requires input.

Progress uses local browser storage. Abilities, money, damage and options persist on the same browser and origin when storage is available. The game resumes at the entrance to your last block. The exact camera and position reset. Moving the HTML to another location or clearing site data can start a new save.

## City Tour

There are nine connected districts with 15 blocks each. The playable rectangle spans 960 m east to west and 1,224 m north to south. The map shows districts in geographic order with north at the top. Choose a district and a numbered block, then Travel here. You can also walk or fly across the intersections. Your starting point is Pacific & 5th in Pacific Heights.

Each block has three simultaneous objectives. Each damaging strike advances the block containing the primary target. Multiple Pulse targets still count once. The street panel displays one unfinished side objective. Tap it to see all three. The separate quick contracts keep paying out wherever you travel. Next job selects an unfinished block. There is no timer or forced route.

- Look halfway along the avenue to find the district landmark. Try Breakwater for cranes, Northstar for tall glass buildings, Solana for arches and a clock tower, or West Marina for the lighthouse. The boats sit beyond the western edge.
- Look for painted metal, car bodies or window glass for material objectives. Check the service lanes behind the buildings for extra props.
- Equip Power or Surge for high and distant targets. Aim near the centre of a support pier on the ground floor to bring down its front bay. A powered hit on an upper wall can open a hole while leaving the lower floor standing.
- A block pays $2,500 and increases cash per hit by 1% of the pre-tour reward. The last block of each district pays $35,000 instead. Master all 135 to complete the tour. Free play continues afterward.

The first block requires 45 damaging hits. Other blocks require 78–126. The tour requires at least 13,695 successful strikes across the city. Averaging 1.5–2.5 seconds per successful strike, including time to reposition, gives 5.7–9.5 hours. This is a pacing estimate. A player concentrating on fast strikes could finish sooner, and exploring or doing additional side objectives can take longer.

## Unlocks

Overdrive unlocks on clearing one block, Bore at 15 and Shock front at 45. Scroll down the map to choose one. Overdrive makes a wider hole, Bore cuts up to 6 m deep and Shock front adds an area pulse to a 3 m radius hit. Charge with 12 damaging strikes, tap the lightning bolt or press Q and aim the next strike normally. Misses keep the charge. You can enable automatic priming in Settings. Attacks always require your input.

The $35,000 City crate grants one of four permanent perks that never need a slot. Each uncapped perk is equally likely. Slipstream increases flight speed, Reserve reduces the hits needed to charge, Cadence shortens manual strike cooldown and Longshot increases powered reach. Each caps at rank 12. Abilities, City perks and tour objectives survive a rebirth.

## Surface damage

Equip Power, Pulse or Surge to strike upper floors from the street. Aim at the timber screen or upstairs glazing on a two-storey villa. Hits remove geometry inside a tapered impact volume, preserving the surrounding wall, texture coordinates and shadows. Overlapping hits can open wider holes. Ground-floor glass now uses this same system. Legacy damage to those individual window panes resets on upgrade. Other prop IDs and the save key are preserved.

## Supports and rubble

Aim at a concrete pier under a balcony with Power, Pulse or Surge. You can also make repeated smaller cuts. When the remaining cross section can no longer carry the span, the affected bay fractures and falls. The upper side walls support the roof corners. A hit through a window has a different effect from taking out its supporting structure. Try denting a street sign and severing the post with a second hit.

Props have no HP cutoff. Light hits dent sheet metal, while repeated or powerful strikes can tear it. Separated parts tumble and settle, and small fragments of displaced material remain. Switch off automatic rebuilding to keep damage. With it enabled, each affected object repairs after 90 seconds without a hit once you move away. Rebuild city restores the entire map. Progress on jobs stays intact.

## Rewards and saves

Cash and XP depend on newly affected surface area, material and the amount that breaks loose. Multiple objects hit by one Pulse count as one damaging strike. Hits on empty space earn nothing. Payday and rebirth multipliers still apply. Tap the wallet to claim banked cash if automatic collection is off.

The existing save key, money, levels, abilities and count carry over. Each previous break counts as one damaging strike toward the guaranteed Flight unlock at 1,800. Older objects saved with zero HP and no geometry history return intact. Saved cuts replay without granting cash, and fallen pieces load in their resting positions.

## Art and code

All geometry and textures were built for this scene. No imported meshes, texture libraries or online services are used. Three.js is the renderer and its MIT license is embedded in the compiled HTML.

- src/engine.js sets up the sky shader, lighting, reflection capture, materials, shadows and geometry batching.
- src/person.js constructs the articulated player and pedestrians from custom cross sections and parametric meshes.
- src/world.js builds the neighborhood, vehicles, plants and damageable props.
- src/damage.js clips mesh faces, generates exposed surfaces and cracks, deforms metal and replays local damage records.
- src/structure.js tracks ground connections and remaining support sections in a local grid.
- src/rubble.js simulates detached pieces with fixed time steps, contact impulses and friction, then batches the resting geometry.
- src/game.js handles camera collision, touch and keyboard controls, animation, fragments, sound and interactions.
- src/progress.js contains reward tables, saves, equipment, contracts, rebirth and automation.
- shell.html supplies the interface and embeds the compiled game at build time.
- materials.py creates the texture maps in art. They are already included. Optional regeneration uses Python with NumPy 2.5.1, SciPy 1.18.1 and Pillow 12.3.0.

## Rebuild locally

Run `node build.cjs` from the extracted source directory with Three.js 0.180.0 and esbuild 0.25.12 available in node_modules. Alternatively, set BP_MODULES to the absolute path of an existing node_modules directory containing both. The script writes index.html in the source directory. It performs no installation or network access. The separate ready-to-play HTML does not require these tools.

## Prototype scope

Buildings and props use original modular designs. Lots and objectives repeat in different combinations across the districts. The roads, terrain, most street lighting, planted palms, moving traffic, boats and pedestrians are scenery. Parked cars can be damaged. The model is stylized. Detailed geometry loads near the player. Distant silhouettes may change as you move closer.

The structural solver samples ground connections and models local bay failure. It does not solve every building load. Detached pieces have gravity, ground contacts and simplified friction. Loose sections can overlap or catch on ledges. Settled rubble cannot be struck again. The new version checks landing contact, separates disconnected supports and rechecks fallen slabs after subsequent cuts. Collisions around openings remain approximate.

A large collapse can pause a frame. Many accumulated cuts increase memory use and load time. The default 90-second rebuild option helps keep long sessions light. Browser storage limits vary. If a full save exceeds storage, the game tries saving progress without cut histories. Device performance on an actual iPad and a full real-time playthrough are unverified. 

The map definitions are in src/atlas.js. src/architecture.js generates the new structures, src/city.js streams the blocks and src/career.js tracks the city tour.
