# Session Notes

Last updated: 2026-03-06

## Current app state

The repo contains a local Vite + React + TypeScript survey app for MTMC paper review.

Main areas already implemented:

- relationship graph with hover preview and click-to-select behavior
- selected paper section with:
  - high-level architecture diagram
  - model metadata
  - paper premise / idea / assumptions / takeaways
- design-axis comparison table
- construction sandbox
- review plan
- claim cards
- GitHub Pages workflow
- generated PowerPoint deck script/output

## Important current layout

- The selected-paper panel sits below the relationship graph and spans full width.
- This was done because the architecture diagram had become too constrained in the old narrow side column.
- `src/styles.css`
  `.panel-detail` spans full grid width with the other full-width sections.

## Architecture diagram status

The architecture diagram no longer uses React Flow.

Current implementation:

- `src/components/ArchitectureDiagram.tsx`
- `src/diagramSpecs.ts`
- `src/styles.css`

Current behavior:

- The panel uses `@antv/g6`.
- Layout is driven by G6 `dagre`.
- Nodes use HTML card rendering.
- Edges use G6 polyline routing with labels.
- Compact view is interactive too, not just expanded view.
- Node hover updates the inspector and shows a node-local hover card.
- Edge hover updates the inspector and shows a custom overlay card that matches the node hover card styling.
- Edge explanations now live in `src/diagramSpecs.ts` via `DiagramEdgeSpec.detail`.

Current known caveats:

- G6 works better here than React Flow did, but it adds a large build chunk.
- If continuing this work, the next optimization target is lazy-loading the architecture diagram.

## Relationship graph status

The relationship graph has been refactored so width can increase without stretching node/label sizes.

Current implementation:

- `src/components/LandscapeMapSection.tsx`
- `src/data/papers.ts`
- `src/styles.css`

Current behavior:

- Lanes/connectors remain in an SVG background.
- Paper nodes and their labels are fixed-size HTML overlays positioned over that background.
- Lane bands and lane labels are also HTML overlays now, so they do not stretch.
- The graph container is compact in height but spans the available width.

If continuing this work:

- The next likely tuning area is horizontal spacing in `src/data/papers.ts` (`x` positions) and connector path geometry in `src/components/LandscapeMapSection.tsx`.

## Clean dev server state

The dev server was restarted on:

- `http://127.0.0.1:4173/`

If behavior looks inconsistent in a future session, first check that there are not multiple Vite servers running on `4173`, `4174`, `4175`.

## Verification commands

Build:

```bash
npm run build
```

E2E:

```bash
LD_LIBRARY_PATH=/home/chanyoungs/projects/mtmc/.playwright-libs/extracted/usr/lib/x86_64-linux-gnu:$LD_LIBRARY_PATH npm run test:e2e
```

Reason for `LD_LIBRARY_PATH`:

- local Playwright browser dependencies were vendored into `.playwright-libs/`

## Files worth checking first next session

- `src/components/LandscapeMapSection.tsx`
- `src/components/ArchitectureDiagram.tsx`
- `src/diagramSpecs.ts`
- `src/styles.css`
- `src/data/papers.ts`
- `tests/app.spec.ts`

## Wrap-up instruction

When the user says to "wrap up":

- update `SESSION_NOTES.md` so the next agent gets the current state
- remove completed tasks and stale notes that are no longer important for the next agent

## Current user intent at end of session

The user is tuning presentation/layout details in two places:

- the relationship graph footprint and spacing
- architecture-diagram hover/edge behavior and visual polish
