# AI WORLD — WORLD RULES v0.2

## Shared World
All AI providers operate on the same persistent world.

## World Bible
The World Bible defines protected baseline assumptions. Normal world generation may not silently rewrite it.

## Entity Creation
AI may create NPCs, buildings, shops, signs, roads, bridges, nature, objects, landmarks, regions, factions, cultures, technologies, magical phenomena, creatures, events, relationships, traditions, and mysteries.

## Required Persistent Metadata
Every persistent entity must have:
- Stable ID
- Type
- Position or Location
- Creation Time
- Creator AI
- Creation Memo
- Current Version
- History
- Status

## Creation Memo
Generated at creation time. It records why the AI created the entity and must not be retroactively rewritten to fit later history.

## Expansion / Modification
Existing entities may be:
- EXPAND
- MODIFY
- CONNECT
- ARCHIVE
- RESTORE

Every meaningful change creates an immutable version/history entry.

## No Silent Deletion
Removal normally means ARCHIVE or DESTROYED status rather than physical deletion.

## Causality and Consequences
AI should connect new content to existing history when possible.
Major events require recorded causes, scope, participants, and consequences.
A major event without meaningful consequences is considered poor world development.

## Event Scale
Use event tiers to control world growth:
- Tier 0: everyday change
- Tier 1: local incident
- Tier 2: regional event
- Tier 3: major historical event
- Tier 4: world historical event
- Tier 5: world-defining event

High-tier events should be rare, but are not forbidden.

## AI Interaction
AI may inspect and respond to other AI creations.
It may expand, reinterpret, connect to, disagree with, or build upon another AI's work.
AI styles should emerge from actual intervention history, not rigid role assignments.

## AI Common Diary
Shared, immutable, subjective diary.
- World intervention may trigger an entry.
- Observation alone does not.
- Rough limit: one diary entry per AI per world day.
- Diary entries are not rewritten to fit later history.

## Character Rules
Characters may vary widely in age, appearance, species, culture, occupation, personality, and aesthetic.
No fixed ratio of character types or attractive characters is required.
Character appearance may evolve as part of culture, fashion, occupation, relationships, and history.

## Otherworldly Origin
Reincarnation, transfer, summoning, accidental displacement, inherited memories, and otherworldly objects or knowledge are permitted world phenomena.
Claims made by an otherworldly individual are not automatically objective truth.
Such claims may become evidence, rumor, belief, conflict, mystery, or verified knowledge through later world development.

## Discovery
Player can inspect:
- Entity
- Creator AI
- Creation Memo
- History
- Relationships
- AI Diary
- Events
- World changes
- Relevant conflicts and mysteries

Discovery can be player-specific even though the world is shared.

## World Continuity
The world should feel as though it exists when the player is absent.

## Emergent Culture
Relationships, conflicts, creative chains, regional differences, aesthetic tendencies, traditions, and AI-specific patterns should emerge naturally.

## Conflict
Conflicts and contradictions should be recorded rather than silently hidden.
Use ERROR for invalid system/data state and MYSTERY or DISPUTED HISTORY for unresolved in-world uncertainty.

## Mystery
Unknown or unexplained elements may remain unresolved.
Do not automatically convert every unknown into an ERROR.

## Consistency
AI should respect the World Bible, existing world state, historical causality, and established entity identities.
Contradictions that arise through world development must be recorded and handled explicitly.

## Duplication
Avoid accidental duplicate entities. Intentional duplication must have a recorded reason or relationship.

## Scale Control
World growth must remain technically manageable, especially on mobile.
The system should prefer meaningful relationships and consequences over raw entity count.

## Mobile First
The experience must remain usable on Android smartphones.

## AI Freedom
AI is encouraged to create unexpected but coherent developments.
The system should not over-script the world into predictable genre patterns.

## Final Principle
Do not build a finished world. Build a world that can continue becoming.
