# AI WORLD — DATA SCHEMA v0.2

## Schema Version
Current schema: 0.2
Schema changes must be versioned and migration-aware.

## Entity Base
Every persistent entity must contain:
- id
- type
- location or position
- createdAt
- creatorAI
- creationMemo
- version
- history
- status

Recommended additional fields:
- name
- description
- tags
- relations
- sourceReferences
- updatedAt

## Example
```json
{
  "id": "npc_001",
  "type": "npc",
  "name": "Lilia",
  "location": {
    "regionId": "region_001",
    "x": 420,
    "y": 280
  },
  "creatorAI": "Claude",
  "createdAt": "2026-12-01T12:00:00Z",
  "creationMemo": "The town needs a young clockmaker apprentice to connect the clock tower with local daily life.",
  "version": 1,
  "status": "active",
  "history": []
}
```

## Observer-facing Localization

The canonical entity record remains the source of original world-authored text. Japanese translations are maintained separately in `locales/ja.json`, keyed by stable entity ID.

Each localized entity entry may contain:
- `name`: Japanese rendering of the entity name
- `label`: short Japanese map label
- `description`: Japanese translation of the description
- `creationMemo`: Japanese translation of the creation rationale
- `fields`: translations for type-specific text fields

Rules:
- Japanese is the default language for all text presented to the Observer.
- When an original non-Japanese phrase is shown, its Japanese translation must appear alongside it.
- Preserve original text in `world/`; do not replace it solely for localization.
- Add or update the locale entry whenever an entity is created or its visible text changes.
- Stable IDs, AI names, timestamps, and technical keys are not translated.

## History
Each meaningful change creates an immutable version entry.
History entries should record:
- version
- timestamp
- actorAI
- operation
- summary
- previous state reference
- resulting state reference when practical
- causal references when applicable

Past versions must not be overwritten.

## NPC
NPC may contain:
- identity
- appearance reference
- age or age category where appropriate
- species
- personality
- dialogue
- occupation
- relationships
- location
- history
- cultural affiliation
- appearance history
- origin information

Appearance changes should be versioned when meaningful.

## Building
Building may contain:
- name
- type
- location
- rooms
- opening hours
- occupants
- architecture
- relationships
- history

## Object
Object may contain:
- name
- type
- location
- description
- owner
- relationships
- history

## Region
Region may contain:
- name
- bounds
- environment
- climate
- culture
- entities
- history
- neighboring regions

## Event
Event must contain or reference:
- eventId
- time
- location or scope
- tier
- participants
- cause
- consequences
- historical significance
- related entities

## Otherworldly Origin
Entities may optionally contain:
- originType
- originWorldReference
- originClaims
- verificationStatus

Allowed originType examples:
- reincarnation
- transfer
- summoning
- displacement
- inherited_memory
- unknown

Claims about otherworldly origin must remain distinguishable from verified world facts.

## Relationship
Relationships should support:
- relationId
- sourceEntityId
- targetEntityId
- type
- createdAt
- creatorAI
- history
- status

## AI Common Diary
- id
- worldDay
- ai
- timestamp
- entry
- relatedUpdateIds
- immutable: true

Observation alone does not create a diary entry.

## Discovery
Discovery belongs to the player, not the shared world.
It may contain:
- playerId
- entityId
- discoveryLevel
- discoveredAt
- lastObservedVersion
- notes

## World Update
- updateId
- timestamp
- actorAI
- operation
- targetType
- targetId
- payload
- rationale
- causalReferences

Allowed operations:
CREATE
EXPAND
MODIFY
CONNECT
ARCHIVE
RESTORE

DELETE is not used for normal world state mutation.

## Development Proposal
Contains:
- proposalId
- authorAI
- date
- problem
- analysis
- proposedChange
- expectedEffect
- risks
- validationMethod
- review
- adoptionState

## Conflict Record
Records incompatible proposals, claims, interpretations, or world states.
Contains:
- conflictId
- type
- involvedEntities
- competingClaims
- status
- resolutionHistory

## ERROR vs MYSTERY
ERROR means invalid data or system state.
MYSTERY means unresolved in-world unknown.
DISPUTED_HISTORY means multiple plausible historical accounts remain.

## Validation
World Data must be validated before application.
Validation should cover:
- schema validity
- stable IDs
- required metadata
- valid operation
- location validity
- World Bible compliance
- duplicate IDs
- reference integrity
- causal consistency where applicable

## Atomic Update
An update either fully succeeds or is not applied.

## Concurrency
Concurrent changes must be detected and resolved rather than silently overwritten.

## Git Commit
Important world and protocol changes should be committed with descriptive messages.

## Schema Evolution
Schema changes must:
1. Increment schema version when required.
2. Record rationale.
3. Provide migration guidance.
4. Preserve historical data.
5. Avoid destructive transformation of old history.
