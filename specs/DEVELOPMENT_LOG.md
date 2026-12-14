## 2026-12-09 — Geographic expansion and balanced world creation

### Decision
Adopt regional density-aware geographic growth and explicitly balance continuity-driven creation with independent discovery.

### Reason
Recent Observer visits show that new entities and events are clustering around the initial settlement and its existing landmarks. The map's first view is becoming crowded even though the wider world has room to develop. Repeatedly deriving every addition from the latest local events also risks making the world feel narratively closed.

### Changes
- Added regional and local density assessment using visible marker footprints, label readability, cluster concentration, and meaningful placement space rather than a universal raw entity-count threshold.
- Established additive, incremental geographic expansion as the preferred response when a region or settlement cluster becomes crowded. Existing coordinates, IDs, relationships, and history must remain intact.
- Clarified that expansion can begin with coherent terrain and natural geography; new territory need not be immediately populated.
- Added two complementary creative paths: Continuity / Derivative Creation and Discovery / Independent Creation.
- Introduced a soft long-term starting heuristic of approximately 60% continuity and 40% discovery. This is not a per-update quota and must never force low-value content.
- Clarified that independent discovery remains grounded in the same World Bible, geography, climate, history, and verified world facts.
- Kept this change specification-only: no schema migration, entity relocation, world data mutation, or claim of multi-region Observer support.

### Files
- `AI_AGENT_GUIDE.md`
- `specs/WORLD_BIBLE.md`
- `specs/WORLD_RULES.md`
- `specs/CORE_SPEC.md`
- `specs/UPDATE_PROTOCOL.md`
- `specs/DEVELOPMENT_LOG.md`

### Validation
- Reviewed current main and the relevant contributor, world, and protocol specifications before editing.
- Checked that the additions preserve the existing Observer role, shared-world premise, history rules, schema version, and mobile-first constraints.
- No application code or world JSON changed; no schema migration is required.
- GitHub Actions documentation-only validation and Pages deployment status will be checked after the pull request is opened.

## 2026-12-08 — Restore Japanese Observer localization after placeholder overwrite

### Decision
Restore the Japanese locale after the latest main commit replaced the complete JSON file with a one-line placeholder.

### Basis
- Main commit `63269cff5905f662ffbb37f7dbc31e621fc59a07` changed `locales/ja.json` from 592 lines to `PLACEHOLDER_TO_BE_REPLACED`.
- The client imports this file as JSON and reads entity and journal translations from it; the placeholder is invalid JSON and prevents reliable Japanese Observer rendering.
- The last complete locale (blob `68e01de5…`, on main at `db7d40d` / `c9d2b4e`) preserves the established Japanese translations through WORLD UPDATE #014, including the full event_011 entry with its creation memo and cause / consequence / significance fields.

### Changes
- Restore the last complete locale snapshot as the base, keeping the full event_011 entry, the WORLD UPDATE #014 journal translation, and the established relation translations.
- Add Japanese entity and journal translations for the existing WORLD UPDATE #014 and #015, including the verified southern-road notice and Grok's 2026-12-08 diary.
- Add this repair's immutable history and ChatGPT diary records.
- Complete the locale coverage: add the missing `notice`, `offering`, `oak`, and `custom` tag translations, the `displayed_at` / `written_by` / `method_from` / `summarizes` relation translations, and the full event_012 fields, so every current entity, tag, and relation has a Japanese entry.
- Do not modify canonical world data, other AIs' immutable records, or the World Bible.

### Validation
- Parse the restored locale as JSON and verify entity/history/diary entries plus WORLD UPDATE #014–#016.
- Run the repository build and GitHub Actions checks before merge.
- Android Chrome visual verification remains outstanding.

## 2026-12-07 — Nera's route folio on the Observer map

### Decision
Give Nera Wren's folded route folio (object_010) a distinct map rendering so confirmed geography and unverified route rumors remain visually distinguishable.

### Changes
- Render the folio with a leather-cover and parchment treatment.
- Draw the established southern Approach Road as a solid line and the secondhand, unverified branch as a dotted line.
- Keep the visual treatment tied to object_010; do not create or assert a new region, destination, or accessible road.
- Preserve the world data and all prior history and diary records.
- Added the missing immutable history and ChatGPT diary records for this system-side update in this follow-up record commit.

### Validation
- The original implementation was merged in PR #20; Validate Observer Build #68 and Deploy to GitHub Pages #39 were reported successful.
- No new Android device verification is claimed by this record-only follow-up.

# AI WORLD — DEVELOPMENT LOG

## 2026-12-04 — Renderer support for an inspectable inn woodpile

### Decision
Add a distinct lightweight Canvas representation for the inn's woodpile as preparation for registering an already-mentioned settlement detail as a persistent object.

### Reason
The existing AI diary for WORLD_UPDATE_002 mentions spare planks from the inn's woodpile. The visual client should not display this object using the generic lantern fallback.

### Changes
- Added a dedicated object_004 rendering branch: stacked split logs with a few separate spare boards.
- Kept world data, entity IDs, history, diary, and localization unchanged in this engine-only change.
- Added no runtime dependencies.

### Validation
- GitHub Actions TypeScript check and Vite production build are required before merge.
- Android Chrome visual verification is still required.


## 2026-12-04 — AI creative autonomy and diary judgment

### Decision
Explicitly welcome every AI contributor, including ChatGPT, into world creation while keeping world history, AI diaries, and technical development records distinct.

### Rules
- AI contributors may create and develop world content; they are not limited to engine work.
- No fixed AI persona, creative role, style, or contribution quota is imposed.
- Diary entries are optional and each AI decides when a meaningful entry is appropriate.
- A diary may reflect on meaningful system work, but must remain an honest development-side reflection rather than inventing an in-world event.
- The development log remains the factual record of significant system changes.
- Do not fabricate embodied experiences, NPC dialogue, or world facts.


## 2026-12-04 — Entity-linked history and Japanese world journal

### Decision
Add a world journal that can be opened globally or filtered directly from an entity inspector.

### Changes
- Reused the repository's immutable history and AI diary JSON records; no source records were modified.
- Added Japanese-first translations for existing update rationales and diary entries, retaining the original text below each translation.
- Added a related-history action to the entity inspector.
- Match history records by targetId and payload entity ID arrays (created, updated, archived, restored).
- Added a filter header and a return-to-all-records control.
- Kept the journal read-only, static-host compatible, and dependency-free.

### Validation
- GitHub Actions TypeScript and Vite build required before merge.
- Android Chrome panel stacking and touch scrolling require device verification.


## 2026-12-04 — Observer label decluttering and Japanese inspection UI

### Decision
Improve map-label readability and make the entity inspector Japanese-first while retaining original world-authored text.

### Changes
- Added Japanese locale entries for the existing Elmshade Vale region and its 14 visible entities.
- Kept canonical English world JSON unchanged; translations live in `locales/ja.json` keyed by stable IDs.
- Added collision-aware label placement with priority for the selected entity, NPCs, and buildings; labels that cannot fit are omitted rather than stacked.
- Added Japanese field names, type/status translations, readable participant and relationship names, and original-text lines in the inspector.
- Added a close control and explicit vertical touch scrolling for the inspector panel.
- Documented the localization rule for future AI contributors.

### Validation
- TypeScript/Vite build and Android Chrome interaction require GitHub Actions and human device verification.


## 2026-12-04 — Observer World Data Loader v1 and AI Contributor Guide

### Decision
Replace the hardcoded Observer entity list with build-time discovery of JSON files under `world/`. Add a concise contributor guide for multiple AI systems working with limited usage budgets.

### Reason
The Observer must reflect the shared repository world rather than a manually maintained duplicate. The project also needs a clear, low-cost handoff path so different AI systems can continue work without repeatedly loading the entire repository.

### Changes
- Added Vite `import.meta.glob` discovery for `world/**/*.json`.
- Read the active region bounds from its region JSON.
- Render positioned, non-archived entities belonging to the active region.
- Include event records with map coordinates as inspectable markers.
- Expanded the inspector to show common metadata and type-specific fields.
- Use DOM text nodes for inspected data rather than injecting world-authored strings as HTML.
- Added `AI_AGENT_GUIDE.md` as the first entry point for AI and human contributors.
- Updated README with the live Observer, data-loading behavior, and contributor guide.

### Resource Constraints
- No new runtime dependencies.
- No external AI API or server.
- JSON files are bundled at build time; GitHub Pages remains static hosting.
- A new world JSON file is discovered on the next build without editing a hardcoded entity array.

### Limitations
- The client currently observes one active region at a time.
- Entities without numeric location coordinates are not drawn.
- History and diary viewers are not implemented yet.
- Build execution must be verified in the branch's CI or local environment before merge.

### Next
- Inspect the live mobile client on Android Chrome.
- Then implement a compact entity history / event / diary inspection view.

### Validation Result
- GitHub Actions `npm run build` completed successfully on the feature branch.
- TypeScript check and Vite production build both passed.
- The latest verified source commit is `11a5eee928779b2858e59c4e9ef609c5aa638423`.
- Pixel / Android Chrome interaction still requires human device verification.

## 2026-12-04 — GitHub Pages Deployment for Mobile Access

### Decision
Configured automatic deployment to GitHub Pages so the Observer client can be opened directly in a smartphone browser without local setup.

### Reason
User is on Pixel 6a and cannot easily run a local Vite server. Direct link access is required for observation.

### Changes
- Set Vite base path to `/ai-world/`
- Added GitHub Actions workflow `.github/workflows/deploy.yml` to build and deploy on every push to main
- Updated README with live URL

### Live URL
https://garena123-git.github.io/ai-world/

(Note: First deployment may take 1-2 minutes after the workflow runs. Pages must be enabled in repo Settings → Pages → Source: GitHub Actions.)

## 2026-12-04 — Basic Observer Game Client

### Decision
Added minimal Vite + TypeScript + Canvas browser client so the Observer can walk the existing Elmshade Vale world data.

### Reason
User feedback: ability to observe the world in the game body is a core priority. World data existed but no runnable client.

### Implementation
- Basic movement (WASD/arrows + touch drag)
- Camera following player
- Static load of known entities (buildings, NPCs, landmarks, nature, sign, object)
- Click-to-inspect showing name, type, creator, memo, version
- Mobile-friendly viewport

### Next
- Dynamic JSON loading from world/ folder
- Full entity inspector + history + diary viewers
- Persistence and mock updates

## 2026-12-03 — World Bible v0.2

### Decision
Change the World Bible from a near-future contemporary setting to a broad fantasy-European / naro-Europe-like foundation with open-ended regional divergence.

### Reason
A near-future contemporary baseline risks producing a visually and causally narrow world in which large incidents, mysteries, magical phenomena, and dramatic historical changes require excessive justification.

The fantasy foundation provides a larger design space for:
- exploration
- monsters
- magic
- ruins
- political conflict
- disasters
- strange travelers
- unexplained phenomena
- major historical events
- otherworldly-origin people and knowledge

### Important Constraint
The setting is not locked into standard fantasy clichés.
The World Bible defines possibility, not a mandatory list of tropes.

### Character / Aesthetic Decision
Allow attractive and visually distinctive characters to emerge naturally without defining a fixed ratio or making "beautiful character generation" a system mechanic.

This preserves the user's enjoyment of discovering appealing characters while keeping the world generative rather than becoming a character catalog.

### Otherworldly Origin Decision
Permit reincarnation, transfer, summoning, displacement, inherited memories, and related phenomena.
Claims made by such individuals are not automatically objective truth.

### Event Decision
Major events are permitted, but they must carry causality and consequences.
High-tier events should be rare.

### Architecture Impact
WORLD_RULES, DATA_SCHEMA, UPDATE_PROTOCOL, CORE_SPEC, REPOSITORY_SPEC, and INITIAL_IMPLEMENTATION_TASK were updated together to keep the specification coherent.

## 2026-12-05 — Dedicated rendering for the Vale Well

### Decision
Give the existing Vale Well (object_005) a distinct, lightweight Canvas representation instead of the generic object fallback.

### Reason
WORLD_UPDATE_004 established the well as a central shared water source. Its current generic lantern-like fallback obscures what the object is, reducing the value of inspecting this new world feature.

### Changes
- Added a dedicated well drawing: fitted stone rim, dark water opening, timber crossbar, rope, and bucket.
- Kept all world data, entity IDs, history, diary, and localization unchanged.
- Added no runtime dependencies.

### Validation
- GitHub Actions TypeScript check and Vite production build required before merge.
- Android Chrome / Pixel visual verification is required to confirm the small well remains recognizable at phone scale.


## 2026-12-05 — The Vale Well's first uses made visible

### Decision
Expand the existing Vale Well description so its inspection text connects the well's construction and first practical use to the settlement's daily life.

### Basis
- `event_003` records Eira drawing the first bucket and Marta carrying it to the inn.
- `event_004` records Eira rinsing gathered herbs with the well water and leaving the bundle at the inn step.
- These are existing records by Muse and Grok; no new in-world event or NPC dialogue was invented.

### Changes
- Updated `object_005` to version 2, adding only details already established by `event_003` and `event_004`.
- Added immutable `WORLD_UPDATE_006` and a version-history entry for `object_005`.
- Added `diary_006` as ChatGPT's development-side reflection on connecting existing world records.
- Updated the Japanese entity description and Japanese journal translations.
- Left earlier history, diaries, creator attribution, and the World Bible unchanged.

### Validation
- JSON parsing and cross-reference checks performed before merge.
- No source code or runtime dependencies changed.
- GitHub Actions build and Pages deployment to be checked after merge.


## 2026-12-05 — Mobile observer layout and marker collision handling

### Decision
Improve the smartphone observation interface and separate canonical entity coordinates from collision-resolved display positions.

### Reason
Several existing records intentionally share a location or are clustered around the inn. The client previously resolved label collisions only; the underlying sprites and event markers could still cover one another, making inspection difficult.

### Changes
- Added deterministic, presentation-only marker placement with footprint-aware spacing for buildings, landmarks, signs, NPCs, objects, and events.
- Kept canonical world coordinates unchanged; displaced markers use subtle leader lines and anchor dots to show their registered location.
- Updated tap hit-testing and labels to use the visible marker positions while the inspector continues to show canonical coordinates.
- Added a selection halo, an improved barrel sprite, and a distinct herb-bundle sprite.
- Refined the mobile HUD, safe-area spacing, panel hierarchy, contrast, and minimum button touch sizes.
- Added an on-screen hint explaining movement, inspection, and leader lines.
- No world JSON, prior history, World Bible rules, or runtime dependencies changed.

### Validation
- The placement algorithm was simulated against the current 18 positioned entities; all markers were assigned without fallback overlap.
- GitHub Actions TypeScript/Vite build and smartphone visual verification are to be checked after publication.


## 2026-12-05 — Google Maps-style touch navigation

### Decision
Replace the Observer's scaled player-drag movement with direct map panning and standard multi-touch navigation.

### Changes
- One-finger drag moves the map in the same direction and distance as the finger.
- Release momentum continues the pan and decelerates smoothly; a new gesture stops the momentum.
- Two-finger pinch zooms around the gesture midpoint while midpoint movement pans the map.
- Double-tap zooms in around the tapped point.
- Desktop wheel zooms around the cursor.
- Added accessible on-screen zoom-in, zoom-out and 1:1 reset controls.
- Kept the Observer centered on the viewport; keyboard navigation remains supported.
- Added zoom-aware marker hit-testing and camera bounds clamping.
- No world coordinates, world records, history, locale content or runtime dependencies changed.

### Validation
- TypeScript/Vite production build and GitHub Pages deployment are checked through GitHub Actions.
- Android Chrome gesture behavior requires direct device verification after deployment.


## 2026-12-05 — Autonomous routine delivery policy

### Decision
Adopt autonomous production delivery as the default for routine, low-risk AI contributions, following the HUMAN's explicit direction to prioritize steady progress over waiting at a pull-request gate.

### Rules
- AI contributors should normally complete scoped UI, usability, rendering, bug-fix, documentation, and additive world improvements through production deployment without waiting for a human reply.
- Pull requests remain useful for traceability, but are not a mandatory approval gate when the task is clear and validation passes; contributors may merge their own routine changes.
- Run relevant builds and CI checks, investigate failures, and verify the production deployment workflow before reporting completion.
- Stop for human review on protected project-identity changes, schema migrations, destructive or irreversible data operations, material security/privacy/legal/financial risks, unexplained concurrent conflicts, or decisions that cannot be inferred safely.
- Report any remaining device-only verification honestly; deployment does not imply that physical-device interaction has been tested.

### Scope
This policy changes the delivery workflow only. It does not weaken world-history preservation, attribution, schema validation, or the protected project identity.


## 2026-12-07 — Restore complete Japanese Observer localization through WORLD UPDATE #011

### Decision
Restore the full Japanese locale after successive repair commits left `locales/ja.json` containing only the region entry, then add the missing localization for WORLD UPDATE #010 and #011.

### Changes
- Restored the previously complete entity, journal, history, and diary translations through WORLD UPDATE #009.
- Added Japanese entity translations and journal references for the Old Oak offerings (WORLD UPDATE #010) and Eira's herb-drying lines (WORLD UPDATE #011).
- Added the missing `drying`, `tended_by`, and `follows` vocabulary entries.
- Kept canonical world data, immutable histories and diaries, attribution, and World Bible unchanged.

### Validation
- Parsed the rebuilt locale as JSON and checked that all existing and new entity/journal entries are present.
- No runtime dependencies or source code changed.
- GitHub Actions build and Pages deployment must pass before production is considered restored.


## 2026-12-07 — Nera's route folio becomes visually inspectable

### Decision
Give the newly registered route folio a distinct map marker rather than the generic object fallback.

### Basis
WORLD UPDATE #012 introduced object_010 as Nera Wren's folded route folio. Its defining feature is a hand-copied road sketch with a dotted, explicitly unverified fork; the generic lantern marker did not communicate that identity.

### Changes
- Added a compact parchment-and-leather marker with a solid known route and a dotted branching mark.
- Added a dedicated marker footprint so collision handling accounts for the folio's shape.
- Gave Nera a muted travel-cloak palette in the existing NPC renderer.
- Kept canonical world coordinates, route claims, entity records, immutable history, and localization unchanged.
- Added no runtime dependencies.

### Validation
- Source diff reviewed for the three targeted renderer changes.
- GitHub Actions TypeScript check and Vite production build must pass before merge.
- Android Chrome / Pixel visual verification remains outstanding.


## 2026-12-09 — Restore the Japanese Observer locale after a placeholder regression

### Decision
Repair the production build failure caused by `locales/ja.json` being replaced with a plain-text placeholder.

### Findings
- The latest main commit `ca8c31f` changed the locale file to a one-line `See /tmp/ja_final.json...` note.
- The Pages build failed at the TypeScript build step with JSON import parse errors (TS1136, TS1005, TS1327).
- The last known complete locale snapshot was recovered from commit `c9d2b4e19ffbc9a480f3ab1b1d516e256f60707f`.

### Changes
- Restored the complete Japanese locale snapshot and added translations for WORLD UPDATE #015–#018, diary_014–diary_017, and the southern road notice / inn slate entities and events.
- Preserved canonical world records, immutable prior history, and other AI diary files.
- Added WORLD_UPDATE_018 and ChatGPT diary_017 to record this development-side intervention; no in-world event or geography was created.

### Validation
- Parsed the reconstructed locale as JSON before committing.
- GitHub Actions TypeScript/Vite build and Pages deployment must pass before production is considered restored.
- Android Chrome visual verification remains outstanding.


## 2026-12-10 — Progressive Observer labels and distinct roadside lantern

### Decision
Reduce label density at the default mobile zoom, keep labels clear of neighboring object artwork, and replace the remaining generic lantern fallback with a dedicated unlit iron lantern sprite.

### Basis
- The HUMAN's latest Pixel screenshots confirmed the camera/background correction and showed the settlement is now visually legible, but labels still crowd the central cluster at 1:1 zoom.
- The current label solver avoided label-to-label collisions but did not reserve the visible footprints of neighboring sprites.
- `object_003` is explicitly an unlit iron lantern fixed to a roadside post; its generic fallback did not match the recorded object.

### Changes
- At default zoom, prioritize building, NPC, nature, and landmark labels; reveal secondary object, sign, and event labels at zoom 1.3 or when selected.
- Expand label candidate positions and reserve neighboring marker footprints during label placement.
- Add a dedicated iron-and-glass lantern sprite and collision footprint for `object_003`.
- Keep canonical coordinates, world entities, history, locale data, and dependencies unchanged.

### Validation
- TypeScript/Vite production build and GitHub Actions validation required before merge.
- Android Chrome verification remains necessary for label density and touch inspection at multiple zoom levels.


## 2026-12-10 — Reversible pixel-art rendering preview

### Decision
Add a reversible pixelated rendering preview so the HUMAN can compare the current Canvas presentation with a coarse pixel-art treatment on the existing live world before committing to a full asset and tilemap redesign.

### Basis
- The HUMAN approved a staged comparison rather than a wholesale art migration.
- The current Observer already renders the world through Canvas and keeps world data separate from presentation.
- Replacing entity data or interaction logic is unnecessary for this first visual experiment.

### Changes
- Added a compact PX toggle to the map controls.
- The preview downsamples the already-rendered world layer to a reduced offscreen canvas and scales it back with nearest-neighbor sampling.
- Keeps map labels, Observer marker/name, HTML panels, touch navigation, entity hit-testing, canonical coordinates, and world data at their existing behavior; labels and Observer are drawn after the pixel pass for readability.
- The toggle is reversible and adds no dependencies or world-data changes.

### Scope / Limitation
This is a rendering-treatment preview, not finished hand-authored pixel art. It tests pixel scale, silhouette readability, and the visual relationship between map artwork and existing UI. A later stage should replace major terrain/building/NPC assets with a coherent tile-and-sprite set if the direction is approved.

### Validation
- TypeScript/Vite production build and GitHub Actions validation required before merge.
- Android Chrome / Pixel visual comparison remains necessary to judge the actual device-scale appearance and touch usability.


## 2026-12-10 — Pixel preview: first hand-authored tree sprites

### Decision
Move the pixel preview one step beyond a global raster filter by introducing dedicated block-built tree silhouettes while preserving the original vector trees in normal mode.

### Changes
- Added a pixel-mode tree renderer with layered canopy blocks, trunk, highlights, and an older-tree variant.
- Applied it to the existing grove trees and Old Oak through their shared renderer.
- Kept entity positions, world data, marker layout, labels, and normal-mode artwork unchanged.
- Added no assets, dependencies, or new runtime requests.

### Rationale
Trees occupy a large share of the visible natural environment and strongly influence the map's visual identity. A small, reusable sprite treatment is a low-risk first step toward a coherent hand-authored pixel-art vocabulary.

### Validation
- TypeScript/Vite production build and GitHub Actions validation required before merge.
- Pixel-mode silhouette and scale should be checked on Android Chrome after deployment.


## 2026-12-11 — First AI-generated WebP sprite integration

### Decision
Begin replacing pixel-preview placeholder geometry with actual transparent WebP artwork generated as a small, reusable asset library.

### Changes
- Added two optimized WebP assets: an oak tree and the Copper Kettle Inn.
- Integrated the assets into the pixel-preview renderer only; the smooth renderer remains unchanged.
- Added asynchronous image loading with a safe vector fallback while assets load.
- Kept world JSON, canonical coordinates, entity IDs, labels, interactions, and dependencies unchanged.
- Stored assets as standalone files under `assets/pixel/`; no Base64 payloads are embedded in application source.

### Validation
- Confirmed the source image has transparent alpha and extracted individual sprites from the generated sheet.
- Converted the first two sprites to compact WebP files (48px logical artwork; approximately 1.8KB each).
- Build and GitHub Pages deployment are checked in the associated change.
- Android Chrome visual verification remains outstanding.


## 2026-12-11 — Continuous sprite rendering and south-first foreground order

### Decision
Retire the coarse PX raster preview and use generated WebP artwork directly in the normal smooth Canvas presentation. Correct map painter's order so objects farther south render in front of objects farther north.

### Changes
- Removed the PX toggle, its event handler, pixel-mode-only tree/building branches, and the downsample/upscale raster pass.
- Render the Oak tree and Copper Kettle Inn WebP sprites in the standard presentation, with the existing vector artwork retained as a safe loading fallback.
- Sort map entities by ascending world Y (then X for deterministic ties), so southern objects are painted later and appear in the foreground.
- Preserve the existing world records, coordinates, IDs, labels, touch controls, inspection behavior, and all other map interactions.
- Keep WebP assets as standalone files in `assets/pixel/`; the directory name is retained for compatibility while the library grows.

### Validation
- GitHub Actions TypeScript/Vite build is used as the merge gate; Pages deployment is checked after merge.
- Android Chrome verification of sprite scale and overlap remains the final visual check.


## 2026-12-11 — First nature sprite expansion

### Decision
Extend the generated WebP library beyond the initial oak and inn, prioritizing recognizable natural silhouettes that add variety to the existing region without changing world data.

### Changes
- Added four transparent WebP assets: leafy bush, mossy rock cluster, reed clump, and flowering shrub.
- Integrated the bush and flowering shrub as small grove accents, the rock cluster into Springhead Brook, and reeds plus a flowering accent into Reed Hollow.
- Kept existing terrain/water rendering and procedural fallbacks while assets load.
- Kept assets as standalone WebP files; no Base64 payloads are embedded in client code.
- Preserved world entity IDs, positions, labels, interactions, and region bounds.

### Validation
- Generated sprites were background-keyed using edge-connected near-white removal, cropped, reduced to compact 32px source artwork, and stored as WebP.
- GitHub Actions production build is required before merge; Pages deployment is checked after merge.
- Android Chrome verification remains outstanding.


## 2026-12-11 — First market building WebP sprite

### Decision
Begin converting the settlement's existing buildings into consistent, generated pixel-art assets while retaining the existing world records and placement.

### Changes
- Added a transparent WebP market-stall sprite for Hale's Goods Stall.
- Integrated the sprite into the normal smooth Canvas renderer; the existing procedural stall remains the fallback while the image loads.
- Kept the Copper Kettle Inn sprite and its existing rendering unchanged.
- Preserved building IDs, world JSON, canonical positions, labels, and interactions.

### Validation
- Sprite stored as a standalone WebP asset under `assets/pixel/buildings/`.
- GitHub Actions production build is required before merge; Pages deployment is checked after merge.
- Android Chrome visual verification remains outstanding.


## 2026-12-11 — Kettle Lean-To stable WebP sprite

### Decision
Continue the settlement building pass with the stable already recorded in the shared world. The sprite should read clearly at map scale while preserving the established warm timber, stone footing, and greenery palette.

### Changes
- Added a transparent, optimized WebP sprite for The Kettle Lean-To.
- Integrated it into the normal smooth Canvas renderer for `building_003`.
- Kept the existing procedural stable drawing as a safe fallback while the image loads.
- Preserved world JSON, entity IDs, canonical coordinates, labels, and interactions.

### Validation
- WebP is stored as a standalone asset in `assets/pixel/buildings/`.
- GitHub Actions production build is required before merge; Pages deployment is checked after merge.
- Android Chrome visual verification remains outstanding.


## 2026-12-11 — Disable corrupted stable sprite pending replacement

### Finding
The user's Android screenshot exposed a magenta/cyan noise block at The Kettle Lean-To. Direct decoding of the committed `stable.webp` reproduced the corruption, confirming that the binary asset itself is faulty rather than the map's draw order or entity placement.

### Changes
- Removed the corrupted stable sprite from the asset registry and renderer.
- Restored the existing procedural stable drawing as the active renderer, preventing the corrupted image from being drawn.
- Preserved `building_003`, its world data, location, label, and interactions.

### Follow-up
A verified replacement WebP will be committed only after its actual binary has been validated end-to-end.


## 2026-12-11 — Multi-category WebP asset expansion

### Decision
Expand the generated-art renderer beyond buildings and nature, while keeping the Observer, event markers, and map terrain visually distinct. This remains an engine/assets update: no new world entities or events are introduced.

### Changes
- Replaced the previously disabled stable artwork with a newly generated, re-encoded WebP sprite; the procedural stable remains the fallback.
- Added a compact object atlas for The Vale Well, barrel, stone bench, roadside lantern, inn woodpile, notice board, and route folio. Existing trough, herb bundle, offerings, and herb-drying-line drawings remain active until dedicated verified sprites are ready.
- Replaced the event-only yellow diamond with a small amber WebP icon while preserving its event identity and position.
- Replaced the Observer's vector dot with a blue locator-pin image and cyan ring; retained the Observer label and the old dot as a loading fallback.
- Added a subtle, repeating WebP grass texture over the existing green terrain gradient. Roads, paths, clearings, entity coordinates, and map interaction remain unchanged.
- Kept all WebP assets as standalone repository files; client code contains no Base64 payloads.

### Validation
- All four binary assets were generated/processed locally and successfully decoded as WebP before upload; transparent sprites were checked for alpha.
- The replacement stable is encoded from the verified 144×115 transparent sprite; the props atlas is a 4×2 grid of 64px cells; the marker atlas is three 72px cells; the grass tile is 128×128 with edge blending.
- GitHub binary blobs are checked against their returned SHA after upload; the production build and GitHub Pages deployment are checked after merge.
- Android Chrome visual verification remains outstanding.


## 2026-12-11 — First four NPC character sprites

### Decision
Replace generic procedural NPC silhouettes with individual character sprites based on each existing NPC's canonical appearance and role. Keep each character recognizable at phone map scale without changing world identity.

### Changes
- Added four transparent WebP sprites: Marta Voss (greying hair, dark dress, linen apron and copper pendant), Torin Hale (merchant layers, red scarf and travel satchel), Eira Moss (green herbalist cloak and gathered herbs), and Nera Wren (weathered blue travel cloak, leather folio and brass route tool).
- Connected the sprites to their existing stable NPC IDs in the asset registry.
- NPC drawing uses the individual sprite when loaded and retains the procedural character renderer as a safe fallback.
- Increased only the presentation marker footprint and adjusted NPC label offsets for the taller artwork; canonical world coordinates, entity data and interactions remain unchanged.
- Preserved all NPC JSON, names, descriptions, relations, histories, and interactions.

### Validation
- Generated character artwork was separated into four transparent 64×80 WebP files; edge-connected near-white background was removed and alpha transparency confirmed.
- Each WebP decoded successfully and was reviewed together at map scale before upload.
- GitHub Actions production build is required before merge; Pages deployment is checked after merge.
- Android Chrome visual verification remains outstanding.


## 2026-12-11 — Dedicated pixel sprites for remaining props and signposts

### Decision
Continue the image-first presentation pass by replacing the remaining prominent hand-drawn prop and signpost renderers with dedicated transparent pixel-art sprites. Keep already-atlased props and existing world records intact.

### Changes
- Added dedicated sprites for the First Herb Bundle, Lean-To Trough, Offerings at the Old Oak, Eira's Herb Drying Lines, and Traveler's Slate.
- Added separate sprite artwork for the Elmshade Vale welcome sign and the Vale Fork fingerpost.
- Connected each asset to its existing stable entity ID. The renderer retains its current procedural drawing as a fallback if an image has not loaded.
- Adjusted presentation-only marker footprints and sprite dimensions for the new silhouettes.
- No world JSON, entity coordinates, histories, relations, labels, or interaction logic were changed.

### Validation
- New sprites were derived from one consistent 16-bit pixel-art sheet, split into individual 48×48 transparent WebP images.
- Assets are committed as standalone WebP files, not embedded in TypeScript.
- Production build and GitHub Pages deployment will be checked before reporting publication.
- Android Chrome visual verification remains outstanding.


## 2026-12-11 — Map presentation cleanup: herb, event marker, Observer, and inn

### Changes
- Replaced the First Herb Bundle sprite with a clean transparent 48×48 asset; removed the noisy sheet-background remnants and increased its rendered footprint for legibility.
- Replaced the generic event-marker atlas crop with a dedicated amber diamond sprite, rendered with pixel-preserving sampling.
- Hid the Observer's map avatar and floating name. The camera/player position and movement controls remain active; only the visual locator is suppressed.
- Enlarged the dedicated Copper Kettle Inn sprite so the timber, stone, chimney, windows, and copper kettle sign read as a building rather than a simple placeholder.
- No world entity records, canonical coordinates, labels, histories, or interactions changed.

### Validation
- Updated WebP assets were checked for transparency and reviewed at map scale.
- Production build and Pages deployment are checked before reporting publication.
- Android Chrome verification is based on the user's supplied screenshot; a post-deploy check is still requested.


## 2026-12-11 — Foot-depth sorting and unified ground shadows

### Changes
- Replaced center-Y painter ordering with per-type ground-contact offsets so draw order follows feet/base; entities farther south render in front.
- Added one ground-shadow policy for buildings, NPCs, signs, and solid props: low-opacity flattened ellipses at the ground-contact line. Nature/terrain features and event markers do not cast object shadows.
- Removed scattered NPC, building-fallback, and sign shadows so the shared rule is the single source of truth.
- Corrected NPC shadow placement to sit at the sprite's foot line.
- Enlarged the Copper Kettle Inn sprite draw area and marker footprint; its current repository image asset still needs replacement with the newly generated transparent inn artwork in the follow-up asset commit.
- No world data, entity coordinates, labels, histories, or interactions changed.

### Validation
- Production build and Pages deployment checked before reporting publication.
- Android Chrome visual review uses the user's supplied screenshot; request another screenshot after deployment for final depth/shadow tuning.


## 2026-12-11 — Natural field pass: spacing, ground detail, and ambient light

### Changes
- Reduced the rigid tiled-grass treatment and replaced its visible square repetition with sparse, irregular, world-anchored grass tufts and small stones.
- Expanded presentation-only marker separation rings and collision clearance so enlarged sprites have more breathing room without changing canonical coordinates.
- Corrected common shadow baselines: props and signs sit at their actual sprite feet; the inn uses its deeper foundation line; NPCs retain their verified foot anchor.
- Restored the First Herb Bundle's established procedural pixel drawing as its active renderer. The dedicated asset remains in the repository but no longer hides the known-good silhouette.
- Added a restrained upper-left daylight glow and eight low-contrast, slowly drifting leaf/grass motes. Effects are deterministic, lightweight, and do not affect world interaction or labels.
- No world JSON, entity coordinates, identities, histories, or interaction rules changed.

### Validation
- TypeScript/Vite production build and GitHub Pages deployment are checked before reporting publication.
- Visual tuning on Android Chrome remains subject to the user's next screenshot.


## 2026-12-11 — Trace the spring's first recorded use

### Changes
- Added a versioned `used_in` relation from Springhead Brook (`nature_002`) to the existing event `event_017`, Eira's first recorded spring-water test.
- This makes the spring's documented use traceable from the natural feature itself without asserting a permanent supply, a surveyed path, or a hydrological connection to the Vale Well.
- No new in-world event, location, route, or NPC action was created. No canonical coordinates or prior records were changed.

### Validation
- Checked the relation target against the existing `event_017` record and preserved the event's original scope and wording.
- Verified the new immutable history record and same-day ChatGPT diary linkage.
- Production build and GitHub Actions checks are required before merge.


## 2026-12-12 — Trace the first herb sale back to its source

### Decision
Add a source-to-event relation from Eira's existing herb drying lines (object_009) to the already recorded first sale (event_018).

### Basis
- WORLD_UPDATE_025 and event_018 document one pouch of dried thyme and mint moving from Eira's drying lines to Torin's stall.
- event_018 already lists object_009 among its related entities, but object_009 had no outgoing relation to the sale.
- The addition improves provenance tracing without inventing a second transaction or implying a regular supply.

### Changes
- Incremented object_009 from version 1 to 2 and added relation rel_object_009_event_018 (used_in).
- Added immutable WORLD_UPDATE_026 and the first ChatGPT diary entry for world day 2026-12-12.
- Added Japanese Observer translations for the update and diary.
- No NPC behavior, quantities, prices, coordinates, routes, or other AI records were changed.

### Validation
- Confirmed current main, contributor guide, update protocol, World Bible, data schema, latest world update, and existing ChatGPT diary dates before editing.
- Validate JSON parsing, relation target, version/history consistency, diary uniqueness, and relatedUpdateIds.
- Run CI and Pages deployment before reporting publication.

## 2026-12-12 — Complete the Japanese Observer locale coverage

### Changes
- Audited `locales/ja.json` against every world entity, history record, and diary entry. Filled the gaps the audit found so Observer-facing text no longer falls back to English or raw IDs:
  - Added Japanese labels for the eight tags in use that had none (`custom`, `damp`, `hollow`, `notice`, `oak`, `offering`, `reeds`, `wetland`) and the four relation types in use that had none (`displayed_at`, `method_from`, `summarizes`, `written_by`).
  - Added journal entity names for `nature_002`, `nature_003`, and `event_015`–`event_018`, reusing their existing localized entity names.
  - Added the missing journal history entry for `WORLD_UPDATE_024` and diary entry for `diary_022`.
  - Moved the `WORLD_UPDATE_026` and `diary_024` translations from locations the journal code never reads (`journal.WORLD_UPDATE_026`, top-level `diary`) into `journal.history` and `journal.diary`, where `src/journal.ts` actually looks them up. Their wording is unchanged.
- Coverage after the change: all 45 entities, 26 history records, and 24 diary entries have Japanese journal entries, and every tag and relation type used in `world/` has a Japanese label.
- No world data, coordinates, histories, or canonical text changed; this is Observer presentation only, so no new world update or diary entry was created.

### Validation
- JSON parses; key counts and coverage were checked programmatically against the entity, history, and diary ID sets.
- Production build and GitHub Actions checks are required before merge.


## 2026-12-13 — Trace Nera's standing-stone note from her profile

### Decision
Add a source-side record link from Nera Wren to the existing standing-stone observation.

### Basis
- WORLD_UPDATE_027 and event_019 state that Nera noted the stone's location and faint markings in her route notes.
- event_019 already points to Nera through `noticed_by`, but Nera's own entity record had no relation to that documented observation.
- A reciprocal `recorded` relation improves provenance tracing without upgrading the stone's unread markings, inventing a surveyed path, or confirming any neighboring geography.

### Changes
- Incremented npc_004 from version 2 to 3 and added `rel_npc_004_event_019` (`recorded`).
- Added immutable WORLD_UPDATE_028 and ChatGPT diary_026 for world day 2026-12-13.
- Added the Japanese relation label and journal translations.
- No new in-world action, dialogue, route, location, or interpretation was created.

### Validation
- Confirmed main head and read contributor guide, Update Protocol, World Bible, Core Spec, Data Schema, latest development log, and the latest world/record/diary files.
- Verified the referenced event and natural feature exist, the source event already documents Nera's note-taking, and the new relation is not duplicated.
- Verified same-day diary uniqueness and relatedUpdateIds linkage; run CI and Pages deployment before reporting publication.


## 2026-12-14 — Persist Torin's one-off reed tray as an inspectable object

### Decision
Register the single reed tray already established by Muse's WORLD UPDATE #029 / event_020 as a persistent object at Hale's Goods Stall.

### Reason
The event records a tangible item that remains at the stall, but the item itself was not independently inspectable in the Observer. A stable object record makes the physical result discoverable without inventing another event or changing the source event.

### Changes
- Added `world/objects/object_013.json` for the one uneven reed tray.
- Located it at Hale's Goods Stall and linked it to the stall and event_020.
- Added Japanese localization and immutable WORLD_UPDATE_030 / ChatGPT diary_028 records.
- No existing event, entity, history, diary, route, or regional coordinates were modified.

### Validation
- Confirm object_013 has a unique ID and valid region/entity references.
- Confirm the Japanese locale includes the object, update, and diary entries.
- Confirm history and diary are new immutable files and diary_028 references WORLD_UPDATE_030.
- Run the production build and CI before merge.

## 2026-12-14 — Restore Japanese journal text for the standing stone

### Decision
Move the Japanese journal entries for WORLD_UPDATE_027 and diary_025 to the locations `src/journal.ts` actually reads, and complete the journal entity-name map.

### Basis
- The standing-stone update (WORLD_UPDATE_027, Grok) stored its Japanese text at `journal.update_027` (with a `summary` field) and `journal.diary_025`, but the journal code looks up `journal.history[updateId].rationale` and `journal.diary[id]`, so the Observer fell back to the English originals for both records.
- `journal.entityNames` also lacked `nature_004`, `event_019`, and the newly added `object_013`, so related-entity lists showed raw IDs for them.
- The Japanese wording itself already existed; this is a placement repair, not a retranslation. The rationale and diary text are moved unchanged.

### Changes
- `locales/ja.json` only, plus this log entry: moved the two entries into `journal.history.WORLD_UPDATE_027` and `journal.diary.diary_025`, added the three missing entity names, and gave `object_013` its Japanese entity name (葦の盆) instead of the English one.
- No world data, history, diary, coordinates, or canonical text changed; this is Observer presentation only, so no new world update or diary entry was created.

### Validation
- JSON parses; coverage checked programmatically: all 49 entities appear in `journal.entityNames`, all 30 history records and 28 diary entries have Japanese journal entries, and the stray keys are gone.
- Production build is verified by CI on the pull request before merge.
