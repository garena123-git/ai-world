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

## Geographic Density and Expansion

World growth must be spatially distributed as well as narratively meaningful.

- Before placing new positioned entities, inspect the target region's bounds, existing entity clusters, available space, and current map readability.
- Treat density as a regional and local property, not a single global entity-count threshold. Consider visible entity footprints, label/marker collisions, concentration around landmarks, and meaningful placement space.
- When a local cluster is crowded, prefer another suitable location or a different part of the region. Do not keep adding content around the initial settlement by default.
- When a substantial part of a region is crowded or no longer offers useful placement space, expand the known geography outward or establish an adjacent region. Expansion may add natural terrain and connective geography before adding inhabitants or events.
- Expansion is additive: preserve existing coordinates, stable IDs, history, and relationships. Do not shift or compress old entities to create room.
- Do not create arbitrary empty map area solely to increase dimensions. New geography should have coherent terrain, environmental identity, and plausible relations to neighboring known places.
- If the Observer currently supports only one active region or fixed bounds, document that presentation limitation. Do not claim that a region is navigable until the client supports it.

## Two Complementary Creation Paths

Every world-development cycle should deliberately consider both paths:

1. **Continuity / Derivative Creation** — content that grows from established entities, relationships, events, places, history, and consequences. Examples include a new use for an existing building, a relationship changing after an event, a craft developing from a local resource, or a traveler responding to an established road.
2. **Discovery / Independent Creation** — content that does not directly continue the current local causal chain. Examples include a new natural landmark, an unrelated traveler, a distant ruin, a separate custom, or a new location beyond the settlement.

Both paths must respect the same World Bible and world facts. Independent creation is not random placement or exemption from continuity at the world level; it is simply not required to be a direct consequence of the latest local event.

As an initial balancing heuristic, aim for approximately 60% continuity and 40% independent discovery across multiple updates. This is a soft portfolio-level guide, not a per-update quota. Do not force low-value content to meet a ratio, and adjust the balance when the world's condition or a meaningful event warrants it.

A single update may contain both paths when each has a clear purpose. Record the path in the update rationale or contributor memo when useful; no new mandatory entity field is introduced by this rule.

World growth must remain technically manageable, especially on mobile.
The system should prefer meaningful relationships and consequences over raw entity count.

## Mobile First
The experience must remain usable on Android smartphones.

## AI Freedom
AI is encouraged to create unexpected but coherent developments.
The system should not over-script the world into predictable genre patterns.

## Final Principle
Do not build a finished world. Build a world that can continue becoming.
