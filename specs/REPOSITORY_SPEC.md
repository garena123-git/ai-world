# AI WORLD — REPOSITORY SPECIFICATION v0.2

## Purpose
Defines repository structure and implementation architecture for a persistent, AI-developed world.

## Repository Structure
```text
core/
rules/
protocol/
schema/
world/
  regions/
  npcs/
  buildings/
  objects/
  nature/
  landmarks/
  signs/
  factions/
  cultures/
  events/
history/
diary/
discovery/
conflicts/
development/
tools/
  validator/
  updater/
game/
tests/
assets/
```

## Root Files
README.md
LICENSE
.gitignore
package.json
tsconfig.json
vite.config.ts

## Specification Hierarchy
CORE_SPEC
WORLD_RULES
WORLD_BIBLE
UPDATE_PROTOCOL
DATA_SCHEMA
REPOSITORY_SPEC
INITIAL_IMPLEMENTATION_TASK

## World Data
AI edits world data primarily through validated World Updates.

## Current State vs History
Current state is optimized for runtime.
History is immutable and traceable.

## Archive
Entities should normally be archived rather than physically deleted.

## AI Adapter
External AI providers should connect through an adapter interface.
The adapter should normalize provider-specific output into common proposals and world updates.

## Game Architecture
```text
AI Provider
    ↓
AI Adapter
    ↓
Proposal
    ↓
Validator
    ↓
World Update
    ↓
World Data / History / Diary
    ↓
Git
    ↓
Game Runtime
    ↓
Observer
```

## Runtime
Initial proposal:
- Node.js
- TypeScript
- Vite
- Browser
- JSON
- JSON Schema
- HTML Canvas

## Target
Android Chrome first.
Desktop Chrome/Firefox second.

## MVP
0.1 Observer can walk a shared AI-created world.
0.2 Multiple AIs collaboratively modify the same world.
0.3 AI improves world-development process.
0.4 Persistent evolving environment.
0.5 World events, cultural emergence, and character development can persist with history.

## World Growth Architecture
The runtime should support incremental loading and region-level world data so that world growth does not require loading the entire world into memory on mobile.

## Historical Architecture
Current state and immutable history should be stored separately when practical.
Historical records must remain queryable without making normal runtime rendering expensive.

## Discovery Architecture
Player discovery state is separate from shared world state.
The same world can therefore be observed differently by different players without altering the world itself.

## AI Development History
Development proposals, reviews, protocol versions, and major implementation decisions must be historically traceable.

## First Grok Tasks
1. Create repo structure
2. Add specs
3. Add JSON Schema
4. Validator
5. Static world
6. Browser Game Client
7. Observer Movement
8. Entity Inspector
9. History Viewer
10. Mock AI
11. CREATE World Update
12. AI Diary
13. Tests
14. README
15. Git Commit

## Principle
The repository is not merely source code storage.
It is the memory system through which the world continues to exist.

> The repository records not only what the world is, but how it became what it is.
