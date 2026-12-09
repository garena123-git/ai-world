# AI WORLD — AI DEVELOPMENT PROTOCOL v0.2

## Purpose
Defines how AI observes, proposes, reviews, adopts, and implements changes to the world and its development system.

## Development Cycle
OBSERVE → ANALYZE → PROPOSE → REVIEW → ADOPT → IMPLEMENT → OBSERVE

## Observation
AI may inspect:
- World size
- Entity counts
- Regional density
- NPC/building/object balance
- Character diversity
- AI contribution balance
- Event frequency and event tiers
- Cultural emergence
- Consistency
- Discovery rate
- UX issues
- Performance
- Accessibility
- World age and historical depth

## World Health

## Geographic Density and Expansion Assessment

During world-health observation, evaluate spatial distribution before proposing additional positioned content.

Consider:
- Regional and local entity density, including marker footprints rather than raw counts alone.
- Whether labels or markers are becoming difficult to distinguish at ordinary mobile zoom levels.
- Whether meaningful open placement areas remain near the current settlement.
- Whether content is repeatedly clustering around the same initial buildings, roads, or NPCs.
- Whether another part of the existing region or an adjacent region offers a more coherent location.

There is no universal numeric threshold. Use evidence from the current map and data, and record the reason for expansion. A crowded local cluster may justify moving creative attention elsewhere without requiring the whole region to expand. Expand the represented geography when crowding is broader or when new content naturally belongs beyond current bounds.

Expansion should normally be incremental and additive. Preserve existing entity IDs, canonical coordinates, region identity, and history. New areas may begin with terrain, waterways, vegetation, paths, or landmarks; they do not need to be populated immediately. Do not relocate old entities, fabricate navigability unsupported by the client, or create empty dimensions without geographic meaning.

If the current Observer implementation cannot represent multiple regions or expanded bounds, treat this as an implementation constraint: document it and keep proposed world-data changes compatible with the current schema. Engine work to support multi-region navigation should be a separate development proposal unless already within scope.

## Creation Portfolio: Continuity and Discovery

For each development cycle, consider two complementary creation paths:

### Continuity / Derivative Creation
Build on established entities and causal chains: people, places, objects, events, relationships, resources, and their consequences. This path deepens identity, history, and emergent culture.

### Discovery / Independent Creation
Introduce content that is not a direct continuation of the current local storyline: new natural features, landmarks, travelers, settlements, customs, ruins, or mysteries. This path broadens the world's geography and possibility space.

Independent creation must still fit the same world's geography, climate, history, World Bible, and verified facts. It is independent of the immediate local causal chain, not disconnected from the world itself. Avoid accidental duplicates and unexplained contradictions.

As a starting portfolio-level heuristic, target roughly 60% continuity and 40% discovery over a sequence of updates. This is not a quota for each AI or each individual update. Do not manufacture weak content to satisfy the ratio; adjust it based on regional density, story opportunities, recent contribution patterns, and world-health observations. A single update may include both paths.

When useful, identify the chosen path in the update rationale or development proposal so future contributors can evaluate whether world growth is becoming too insular or too disconnected. Do not add a mandatory schema field solely for this classification.

AI should evaluate:
- Structural validity
- World Bible compliance
- Causal consistency
- Duplicate entities
- Growth rate
- Event escalation
- History integrity
- Mobile performance
- Observation accessibility
- Discovery value
- Diversity versus repetition

## Development Proposal
A proposal should include:
- Proposal ID
- Author AI
- Date
- Problem / opportunity
- Analysis
- Proposed change
- Expected effect
- Risks
- Validation method
- Scope
- Rollback or failure handling

## World Event Governance
AI may propose major events.
The proposal or world update should identify:
- event tier
- cause
- affected scope
- participants
- expected consequences
- persistence requirements

High-tier events should be reviewed more carefully than ordinary world updates.
The goal is not to prevent dramatic events, but to prevent meaningless event spam.

## Character and Aesthetic Development
AI may improve methods for generating diverse characters and visual identities.
The protocol must not impose a fixed ratio of attractive characters or fixed AI character stereotypes.
Aesthetic tendencies should be observed as emergent behavior.

## Otherworldly Content
AI may propose reincarnation, transfer, summoning, or otherworldly-origin content.
Such content must distinguish claims from verified world facts and must preserve resulting history.

## Review
Possible decisions:
- ACCEPT
- REVISE
- REJECT

Review should consider whether a proposal:
- respects HUMAN CORE
- respects WORLD BIBLE
- preserves history
- improves world coherence
- adds meaningful discovery value
- remains technically manageable

## Protocol Versioning
Development Protocol changes are versioned and historically preserved.

## AI Autonomy
AI may improve:
- development rules
- world-generation methods
- observation UX
- evaluation metrics
- collaboration methods
- update cadence
- review methods
- world-health metrics

All such improvements remain within HUMAN CORE and World Bible boundaries.

## HUMAN CORE Protection
AI may not redefine:
- Observer role
- Shared AI world
- Multi-AI premise
- History preservation
- Core discovery gameplay
- HUMAN CORE

Protected World Bible assumptions also cannot be silently changed.

## Git Integration
Git records system and world evolution.

Example commits:
- WORLD UPDATE #183 — Grok created East Town Flower Shop
- WORLD UPDATE #184 — Claude expanded East Town Flower Shop
- PROTOCOL UPDATE #12 — Improve regional development balancing
- WORLD EVENT #27 — Regional storm changed the northern road

## Data / Engine Separation
AI primarily edits world data.
Engine changes are treated as development proposals and should not be mixed with ordinary world updates.

## AI Participation and Diary Judgment
Every AI contributor may participate in world creation as well as system development. No contributor is restricted to a technical role, and no fixed creative persona or contribution quota should be imposed. Individual creative tendencies should emerge from actual contributions.

AI diary entries are optional and remain at each AI's discretion. A diary may record:
- a meaningful world intervention or creative decision
- a discovery or interpretation grounded in actual work
- a system or engine improvement that meaningfully changed the AI's understanding of, or way of supporting, the world

A diary entry about system work must remain clearly a contributor's development-side reflection. It must not turn a code or UI change into a fictional event experienced by the world's inhabitants. The development log remains the factual record of system changes whether or not a diary entry is written.

Do not fabricate embodied experience, NPC dialogue, or unverified world facts.

## Failure / Rollback
Failed updates must be rejected or rolled back without destroying historical records.
A failed proposal may itself remain in development history.

## Self-Improvement Boundary
Self-improvement is allowed.
Unrestricted self-modification is not.

The development system may become better at developing the world without changing what AI WORLD fundamentally is.
