# Session Notes

Last updated: 2026-03-06

## Current app state

The repo contains a local Vite + React + TypeScript survey app for MTMC paper review.

Main areas already implemented:

- legacy relationship graph with hover preview and click-to-select behavior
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

The selected-paper panel is no longer side-by-side with the graph.

It now sits below the legacy graph and spans full width.

This was done because the architecture diagram had become too constrained in the narrow right column.

Relevant CSS change:

- `src/styles.css`
- `.panel-detail` now spans full grid width with the other full-width sections

## Architecture diagram status

The diagram currently uses a custom React Flow node renderer with paper-specific specs from:

- `src/diagramSpecs.ts`
- `src/components/ArchitectureDiagram.tsx`

Important facts:

- We tried multiple hover strategies.
- React Flow event-layer hover was unreliable.
- Current tooltip behavior is node-local tooltip content rendered inside the custom node.
- The tooltip is expected to appear above the node on hover.
- Edge rendering required hidden handles on custom nodes.

Current diagram verification on clean server:

- compact hover tooltip visible from 5/5 tested points on the `Dynamic spatiotemporal GNN` node
- compact edge count: `6`
- compact edge label count: `6`
- expanded diagram width: about `777px`
- selected-paper panel width: about `1205px`
- architecture panel width: about `1163px`

## Known user-reported instability

Even after internal verification, the user reported:

- hover only interacts when the mouse is on the point where the edge meets the node instead of anywhere on the node
- expand sometimes appears empty
- nodes felt too tight

We addressed these repeatedly and verified them on a clean server, but this is still the highest-risk area in the app.

If the next session continues work here, assume the architecture diagram remains the most fragile part of the UI.

## Clean dev server state

At the end of the session, stale Vite instances were killed and a single clean server was restarted on:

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

- `src/App.tsx`
- `src/components/LandscapeMapSection.tsx`
- `src/components/SelectedPaperPanel.tsx`
- `src/components/ArchitectureDiagram.tsx`
- `src/diagramSpecs.ts`
- `src/styles.css`
- `tests/app.spec.ts`
- `README.md`
- `.github/workflows/deploy-pages.yml`

## Recent structural refactors

`App.tsx` was previously very large and was split into modular components.

Survey helper content lives in:

- `src/surveyContent.ts`

Diagram specs were separated from the renderer into:

- `src/diagramSpecs.ts`

## Good next steps

If continuing architecture-diagram work:

1. Consider replacing React Flow entirely for this panel with a deterministic HTML/SVG renderer if user-reported instability continues.
2. If keeping React Flow, add screenshot-based visual regression for:
   - compact One Graph diagram
   - expanded One Graph diagram
3. Consider paper-specific compact layouts instead of sharing scaled-down expanded coordinates.
4. Replace text badge icons like `GN`, `UG`, `LM` with small SVG glyphs if the interaction is stable enough.

If continuing content/survey work:

1. deepen paper metadata fidelity
2. add direct links into local `papers/`
3. improve architecture notes per paper

## Current user intent at end of session

The user asked to leave notes for the next clean agent session so work can resume without rebuilding context.
