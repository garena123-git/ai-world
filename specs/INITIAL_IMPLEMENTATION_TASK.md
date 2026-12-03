# AI WORLD — INITIAL IMPLEMENTATION TASK v0.2

## Purpose
Implement the smallest working AI WORLD system that proves:
AI-created world → validated update → persistent world change → history → diary → observer.

The MVP should also prove that the world can support fantasy content, character development, and world change without hard-coding a conventional game progression system.

## Technical Decisions
Language: TypeScript
Runtime: Browser
Build: Vite
Data: JSON
Validation: JSON Schema + TypeScript validation
Game: HTML Canvas
Target: Android Chrome
Secondary: Desktop Chrome / Firefox
Version Control: Git

## Definition of Done
- Git repository works
- TypeScript works
- Browser game starts
- Android Chrome works
- Observer can move
- World Data exists as JSON
- NPC, Building, Object exist
- Entity Inspector works
- History Viewer works
- AI Common Diary works
- Mock AI generates updates
- Validator rejects invalid updates
- Valid update changes world
- History is preserved
- Reload preserves world
- An NPC can have appearance metadata
- An NPC can be modified while preserving appearance/history versions
- An event can record cause and consequence
- Otherworldly-origin metadata can be represented without treating claims as objective truth

## Do Not Implement Yet
- Real Grok/Claude/Gemini/GPT APIs
- Combat
- RPG stats
- Inventory
- Quests
- Gacha
- Score
- Levels
- Multiplayer
- 3D
- Complex animation
- Fixed character rarity systems
- Fixed "beautiful character" generation ratios

## Tasks
### TASK-001 Repository Initialization
Create package.json, tsconfig.json, vite.config.ts, .gitignore, README.md.
Verify npm install, npm run dev, npm run build.
Commit: INITIALIZE AI WORLD REPOSITORY

### TASK-002 Core Specifications
Add CORE_SPEC.md, WORLD_RULES.md, WORLD_BIBLE.md, UPDATE_PROTOCOL.md, DATA_SCHEMA.md.
Do not silently modify protected assumptions.

### TASK-003 World Bible
Create the protected World Bible v0.2.
Initial world tone should support fantasy-European / naro-Europe-like development while leaving room for regional divergence, magic, supernatural phenomena, and otherworldly-origin content.

### TASK-004 Initial World
Create:
1 Region
1 small town
1 road
1 small park or natural area
1 building
3 NPC
3 objects
1 landmark
1 sign
1 simple local event

At least one NPC should have appearance metadata.

### TASK-005 Entity Data
Implement required entity fields:
id, type, location, createdAt, creatorAI, creationMemo, version, status.

### TASK-006 Entity History
Implement immutable version history.

### TASK-007 World Update
Implement:
CREATE, EXPAND, MODIFY, CONNECT, ARCHIVE, RESTORE.
DELETE is not used in v0.1.

### TASK-008 Validator
Validate stable IDs, types, creator AI, creation memo, location, World Bible compliance, duplicate IDs, and operation validity.

### TASK-009 World Updater
Apply validated updates while preserving history.

### TASK-010 AI Common Diary
Create diary entry when AI actually intervenes. Observation alone does not create one. Limit roughly one per AI per world day.

### TASK-011 Mock AI
Create MockGrok, MockClaude, MockGemini.
Use different sample interventions only as test data, not fixed permanent roles.

### TASK-012 Browser Game Client
Canvas-based minimal game.

### TASK-013 Observer Movement
Touch-friendly movement for Android Chrome.

### TASK-014 Camera
Separate world, camera, and screen coordinates.

### TASK-015 Entity Inspection
Show Name, Type, Creator AI, Creation Time, Creation Memo, Current Version, Status.

### TASK-016 History Viewer
Display chronological versions.

### TASK-017 AI Diary Viewer
Display AI, Date, Entry; filter if practical.

### TASK-018 Discovery
Keep player discovery data separate from shared World Data.

### TASK-019 World Update in Game
Apply Mock AI update and show newly created entity in-game.

### TASK-020 Persistence
Use IndexedDB or localStorage while preserving JSON compatibility.

### TASK-021 World State Reset
Developer-only reset.

### TASK-022 Tests
Test entities, updates, validator, history, diary, discovery.

### TASK-023 Mobile Verification
Verify actual Android Chrome operation.

### TASK-024 README
Document purpose, architecture, setup, world data, updates, tests, reset, limitations, and next tasks.

### TASK-025 Development Log
Record significant implementation decisions with decision, reason, alternatives, rejected alternatives, impact.

### TASK-026 Event Persistence
Implement a minimal event record with tier, cause, participants, and consequences.

### TASK-027 Character Evolution
Implement an NPC appearance/history field and a simple MODIFY example that changes appearance while preserving the previous version.

### TASK-028 Otherworldly Origin Metadata
Implement optional origin metadata and distinguish claims from verified facts.

### TASK-029 Emergent Content Test
Run a small deterministic test where multiple Mock AIs build on the same entity rather than creating isolated content.

## Stop Conditions
- Specification conflict
- HUMAN CORE change required
- World Bible change required
- Major architecture change required
- External AI API required

Record and stop instead of inventing a rule.

## Forbidden Changes
Do not redefine:
- Player = Observer
- Shared World
- Multiple AI
- AI world creation/modification
- History preservation
- AI Common Diary
- Discovery as core gameplay
- HUMAN CORE

Do not add unnecessary game mechanics.

## Final Acceptance Test
1. Start game
2. Observer enters small town
3. Inspects building
4. Sees Creator AI / Creation Memo / Version
5. Opens History
6. Opens AI Diary
7. Mock Claude creates NPC
8. Validator accepts
9. World Update applies
10. NPC appears
11. Observer discovers NPC
12. Another Mock AI expands or connects to the NPC
13. Appearance or relationship history is preserved
14. A simple event records cause and consequence
15. Reload page
16. NPC remains
17. History remains
18. Diary remains
19. Discovery remains correct

## Git-connected AI Agent Instruction
Implement incrementally.
After each task:
1. Run tests.
2. Run TypeScript build.
3. Verify affected functionality.
4. Update DEVELOPMENT_LOG.md for significant decisions.
5. Commit with specified message.

Do not modify HUMAN CORE.
Do not silently change WORLD BIBLE.
Do not delete historical data.
Do not introduce unnecessary mechanics.
Prefer simple deterministic implementations.
If a specification conflict is discovered, record it and stop.

Start with TASK-001.

## Success Definition
The MVP succeeds when an AI-created world can change while the player is absent, preserve its history, and allow the player to observe those changes through a browser.
