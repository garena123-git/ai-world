# AI WORLD — DEVELOPMENT LOG

## 2026-12-04 — Observer History and Diary Viewer v1

### Decision
Add a lightweight in-game journal that reads existing history and diary JSON records and presents them in two tabs.

### Reason
Observation should include not only current entities but also the causes and memories behind world changes. The user should be able to inspect the shared AI world from the mobile browser without opening raw repository files.

### Changes
- Added a compact "記録" button and overlay with World Updates / AI Diary tabs.
- Load `history/**/*.json` and `diary/**/*.json` at build time using Vite glob imports.
- Sort entries newest first and display update actor, operation, rationale, causal references, diary author, date, and entry.
- Render repository text through DOM text nodes.
- Keep the viewer read-only and add no runtime dependencies.

### Validation
- GitHub Actions `npm run build` passed after fixing a TypeScript unused-variable error found during the first journal build.
- The latest verified source commit before this log-only update is `5591847a7493ed4185ddfd1d1d1601f26660f0dc`.
- `npm install` reported two dependency audit advisories (one moderate, one high). They were not auto-fixed; investigate separately before changing dependency versions.
- Android Chrome / Pixel touch scrolling and visual layout remain to be checked on a real device.

### Limitations
- The viewer shows the records currently present in the repository; it does not yet reconstruct historical world states.
- Entries are bundled at build time and update on the next deployment.

### Next
- Verify the viewer on Android Chrome.
- Add links from an inspected entity to related history records when the data references support it.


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
