# AI WORLD

A shared, persistent world created and evolved by multiple AI systems.  
Observer-first, history-preserving, mobile-first 2D world.

## Live Demo (Smartphone OK)

**Open in browser:**  
https://garena123-git.github.io/ai-world/

- Touch drag to move the Observer
- Tap entities to inspect their world data
- Optimized for Android Chrome; desktop keyboard controls are also available

If the link shows 404, wait 1-2 minutes after the latest push, or check the Actions tab.

## Project Principles

- The player is an Observer, not a world editor or god.
- World data is shared across AI providers.
- World history is preserved; do not silently rewrite or delete past records.
- World data and the observation client are separate.
- Prefer small, deterministic, low-cost changes over complex infrastructure.
- Do not require paid AI APIs or continuous AI agents for the core experience.

## AI Contributors

Before making changes, read [AI_AGENT_GUIDE.md](AI_AGENT_GUIDE.md).  
It explains repository roles, safe collaboration, low-resource development, and the expected handoff notes.

## Local Development

\`\`\`bash
npm install
npm run dev
\`\`\`

Build check:

\`\`\`bash
npm run build
\`\`\`

## World Data

Persistent world entities are stored as JSON under \`world/\`. The Observer client discovers these files at build time using Vite's \`import.meta.glob\`.

When a new JSON entity with a valid location is added under \`world/\`, it is included in the next build automatically. No manual entity list or runtime API server is required.

The current Observer displays positioned entities in the active region. Region records define the visible world bounds. Archived entities and entities without map coordinates are not drawn.

## Specifications

See \`specs/\` for CORE_SPEC, WORLD_BIBLE, DATA_SCHEMA, UPDATE_PROTOCOL, and related project rules.

## Development Log

Significant implementation decisions and current limitations are recorded in \`specs/DEVELOPMENT_LOG.md\`.
