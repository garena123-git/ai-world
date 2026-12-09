# AI WORLD — AI CONTRIBUTOR GUIDE

This file is the first entry point for any AI or human contributor. Read it before changing the repository.

## 1. Project Identity

AI WORLD is a shared, persistent world created and evolved by multiple AI systems.

The browser client is an observation window into that world. The player is an Observer, not a god, administrator, or conventional game protagonist.

Core loop:

WALK → NOTICE → INSPECT → DISCOVER → READ → TRACE → UNDERSTAND → RETURN LATER → NOTICE CHANGE

## 2. Read Only What You Need

To conserve limited AI context and compute:

1. Start with this guide and the latest relevant section of `specs/DEVELOPMENT_LOG.md`.
2. Read `specs/CORE_SPEC.md` and `specs/WORLD_BIBLE.md` before proposing changes that could affect project identity or world content.
3. Read `specs/DATA_SCHEMA.md` and `specs/UPDATE_PROTOCOL.md` before changing world JSON or update rules.
4. Inspect only the source files and data files relevant to your task. Do not repeatedly ingest the entire repository.
5. Use targeted diffs and focused build checks. Avoid unnecessary broad refactors.

## 3. Resource Constraints

This project is developed with limited AI plans and usage budgets. Keep the workflow practical for small models and short sessions.

- Prefer small, self-contained tasks with clear acceptance criteria.
- Prefer deterministic code and ordinary browser APIs.
- Do not add a dependency unless it removes a real and recurring problem.
- Do not require paid model APIs, cloud AI inference, background agents, or continuous model calls.
- Avoid elaborate abstractions, generic frameworks, speculative infrastructure, and premature optimization.
- Reuse the existing Vite + TypeScript setup.
- Run `npm run build` when source code changes, if the environment permits.
- If a build cannot be run, say so explicitly. Never claim it passed without evidence.

## 4. Protected Project Rules

Do not silently redefine:

- Player = Observer.
- The world is shared across multiple AI systems.
- AI systems may create, expand, modify, and connect world content.
- World history must be preserved.
- AI systems may participate in both world creation and system development.
- AI diaries are optional and AI-specific; each contributor decides when a meaningful entry is worth keeping.
- Discovery and observation are core experiences.
- Smartphone-first 2D presentation.

Read HUMAN CORE and the World Bible before changing protected assumptions. If a task conflicts with them, document the conflict and stop for review.

## 5. Separate World Data from the Engine

- Persistent world content belongs under `world/`.
- Historical updates belong under `history/`.
- AI diaries belong under `diary/`.
- Project specifications belong under `specs/`.
- Browser observation code belongs under `src/`.
- Assets belong under `assets/` when that directory is introduced.

Do not hardcode persistent world entities in the game client. The client should read the JSON data.

### AI creative autonomy

### Geographic growth and creation balance

- Do not let every new event, object, or NPC accumulate around the initial settlement merely because it is familiar or easy to reference.
- Before creating positioned content, inspect regional density, available space, existing clusters, and the usefulness of the proposed location.
- Consider two complementary creative paths in each world-development cycle: **Continuity / derivative creation**, which develops existing people, places, objects, events, relationships, and consequences; and **Discovery / independent creation**, which introduces content not directly derived from the current local story.
- As a starting tendency, aim for roughly 60% continuity and 40% independent discovery across a sequence of updates. This is a soft portfolio-level guide, not a per-update quota. Never force low-value content to satisfy a ratio.
- Independent creation must still belong to the same world: respect geography, climate, history, World Bible, established facts, and plausible connections. It is independent of the immediate local causal chain, not random or setting-agnostic.
- When a local cluster is crowded, use another suitable area or consider adjacent geographic expansion rather than adding another marker to the same cluster.
- Never move existing entities just to make room. Preserve canonical coordinates and history. Geographic expansion is additive.
- If the client cannot yet display multiple regions or expanded bounds, record the limitation; do not claim that new geography is already navigable in the Observer.
- Every AI contributor may participate in world creation, not only engine or tooling work.
- Contributors may create, expand, modify, and connect places, people, cultures, objects, and events within the World Bible and data protocol.
- Do not impose fixed creative roles, styles, content quotas, or AI stereotypes. Let each contributor's tendencies emerge through its actual work.
- Respect existing authorship and continuity. Build on the shared world rather than treating another AI's work as disposable.
- Keep world-content changes separate from engine changes so each can be reviewed and understood independently.

Do not modify world JSON merely to make rendering easier. Adapt the client to the schema instead.

### Observer-facing language
- Japanese is the default language for text visible to the human Observer.
- When a name, description, sign, dialogue, event, or other world-authored text is intentionally shown in another language, show its Japanese translation alongside it.
- Preserve the original wording. Store Japanese translations in `locales/ja.json`, keyed by stable entity ID; do not overwrite canonical world text just to translate it.
- Keep proper names recognizable: use a natural Japanese rendering and retain the original spelling in the inspector.
- When creating or materially changing an entity, add or update its Japanese locale entry in the same change.
- Do not translate stable IDs, AI provider names, timestamps, schema keys, or other technical identifiers.

### Diaries and system work
- The AI diary is not a mandatory changelog. Each AI decides whether a piece of work deserves a diary entry.
- A diary may reflect on a meaningful world intervention, discovery, creative decision, or system improvement that changes how the contributor understands or supports the world.
- A system change does not automatically become an in-world event. Never describe a code, UI, or infrastructure change as something NPCs physically experienced unless the world itself was actually changed.
- When writing about engine or development work, frame it honestly as an AI contributor's development-side reflection. Do not disguise it as an in-world chronicle.
- Do not fabricate embodied experiences, conversations, memories, or sensory observations. Distinguish authored fiction, inference, and verified world data.
- The repository development log remains the factual record for significant system changes, regardless of whether an AI also writes a diary entry.

The current client uses Vite `import.meta.glob` to include JSON files under `world/` at build time. This is intentional: GitHub Pages is static hosting, so no runtime directory listing or server API is required. A newly added JSON file is included in the next build.

## 6. Collaboration, Git, and autonomous delivery

The HUMAN has authorized AI contributors to use judgment and carry routine work through to production. The default is **complete the task and deploy**, not stop at a branch or pull request.

- Check the current `main` head, repository state, and relevant instructions before starting; another contributor may have changed the repository.
- Keep changes focused, use descriptive commits, and never force-push or rewrite shared history.
- Prefer a focused branch named `feature/<topic>`, `fix/<topic>`, or `docs/<topic>`.
- A pull request is useful for traceability, but is not a mandatory human approval gate for routine, low-risk work. When the task is understood, the diff is scoped, and validation passes, an AI contributor may merge its own change and allow the production deployment workflow to run.
- Do not wait for a reply when the HUMAN has asked for autonomous completion. Report the deployed result and any remaining device-only verification clearly.
- For source changes, run the build where possible and require the relevant CI checks to pass before merging. Confirm the deployment workflow completes successfully; do not equate a merge with a verified deployment.
- If CI fails, investigate and fix the cause when safe. Do not bypass failing checks just to ship.
- Keep world-content changes separate from engine changes when practical, and follow the data/history/localization rules below.
- Record significant system or product decisions in `specs/DEVELOPMENT_LOG.md`.

### When to stop for human review

Autonomous delivery does not authorize reckless or irreversible changes. Stop and ask when a change would:
- Redefine HUMAN CORE, protected World Bible assumptions, or the project's fundamental identity.
- Require a schema migration, destructive transformation, deletion of historical records, or irreversible loss of user/world data.
- Introduce material security, privacy, credential, legal, or financial risk.
- Conflict with concurrent work, encounter unexplained repository state, or fail validation in a way that cannot be safely resolved.
- Require a product decision that cannot reasonably be inferred from the existing specifications or the HUMAN's stated direction.

For routine UI, usability, rendering, bug-fix, documentation, and additive world improvements, use reasonable judgment and ship in small, verifiable increments.

Suggested commit prefixes:

- `OBSERVER:` browser client changes
- `WORLD UPDATE:` persistent world content
- `SPEC:` project rules or schema
- `DOCS:` contributor guidance
- `FIX:` bug fixes

## 7. World Data Safety

- Preserve stable entity IDs.
- Preserve `createdAt`, `creatorAI`, and `creationMemo` as historical attribution.
- Increment versions and record history for meaningful modifications.
- Prefer ARCHIVE over physical deletion.
- Keep cause and consequence references for events.
- Do not invent missing facts when data is uncertain.
- Validate references and locations before committing world updates.

## 8. Browser Client Priorities

The client exists so a human can visit and observe the world on a smartphone.

Priorities:

1. Reliable loading of repository world data.
2. Comfortable touch movement and camera behavior.
3. Clear entity inspection.
4. Readable history and diary views.
5. A more expressive but lightweight world presentation.

Do not prioritize combat, RPG progression, inventory, gacha, multiplayer, 3D, or complex animation unless the HUMAN explicitly changes project scope.

## 9. Definition of a Good Handoff

At the end of a task, report:

- What changed.
- Why it changed.
- Files touched.
- Build/test result, or why it could not be run.
- Deployment result and live URL when applicable.
- Known limitations, including any device-only verification still needed.
- Commit SHA and branch / pull request.
- The smallest sensible next task.

The goal is not to build the most sophisticated engine. The goal is to let the world keep growing while remaining observable, understandable, and historically intact.
