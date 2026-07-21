# Signal Constellation Implementation Worklog

## Status

- Mode: product
- Product: Signal Constellation
- Folder: `/Users/natochi/projects/old and small projects/tools/signal-constellation`
- Original sibling preserved: `path-packets` was not modified.

## Decisions

- Decision summary: Build a sibling Toolcraft product with runtime-owned controls, a timeline-driven procedural SVG preview, and Canvas delivery exports.

## Renderer

- Decision: Use a native SVG preview backed by a deterministic procedural model, with fibers, branches, emitters, trails, and particles batched into palette/depth paths.
- Reason: The requested output is vector geometry, and batching retains every visible signal while reducing per-frame DOM reconciliation.
- Evidence: `src/app/product-renderer.tsx`, `src/app/signal-constellation.ts`, and the native 1600×1200 browser dimension check.

## Timeline

- Decision: Use the Toolcraft playback timeline with one seamless, forward-only eight-second loop.
- Reason: The fibers fluctuate continuously and particles travel away from the pipelines; runtime playback, scrub, loop, and duration controls should own that motion.
- Evidence: `src/app/app-schema.ts`, `src/app/app-acceptance.ts`, and the timeline browser test.

## Layers

- Decision: Keep the composition as one product renderer without an editable Layers panel.
- Reason: Fibers, pipelines, branches, and particles are one coupled procedural system rather than independently authored objects.
- Evidence: `src/app/app-schema.ts` disables layers and `src/app/product-renderer.tsx` owns the renderer layer inventory.

## Controls

- Decision: Use built-in Toolcraft text, continuous slider, discrete slider, color, switch, select, and panel action controls.
- Reason: Every value model maps directly to a built-in; no custom control is justified.
- Evidence: `src/app/app-schema.ts`, `starterControlSectionInventory`, and browser control coverage in `e2e/signal-constellation-acceptance.spec.ts`.

## Export

- Decision: Export PNG/JPG and recorded MP4/WebM through Canvas 2D using the same deterministic scene model as SVG preview.
- Reason: SVG is ideal for live vector preview while still/video delivery requires raster frames and browser-supported encoders.
- Evidence: `src/app/export.ts`, `src/routes/index.tsx`, and export acceptance/performance scenarios.

## Performance

- Decision: Cap the useful live range at 64 fibers, 5 pipelines, 9 branches per channel, and 240 particles; memoize topology and batch SVG paths by palette/depth.
- Reason: These limits remain visually denser than the supplied still while avoiding unnecessary DOM and raster work during live motion.
- Evidence: `src/app/app-performance.ts`, `src/app/product-renderer.tsx`, unit contracts, and targeted dense Playwright measurements.

## Decision Trail

### Iteration 1 — Separate procedural motion product

- Request: Create another Toolcraft tool in a different folder for fluctuating colored lines entering pipelines and becoming points that recede into distance.
- Task type: New Toolcraft product build.
- User-visible result: A dark animated signal graph with editable fiber motion, pipeline topology, particle depth, palette, background, timeline, and exports.
- Source/reference checked: The two still images supplied in chat and the existing sibling Toolcraft folder structure.
- Reference inputs: Static graph imagery showing converging multicolor fibers, horizontal transport channels, branching emitters, and a downstream point cloud.
- Docs/contracts read: `AGENTS.md`, workflow, assembly workflow, decision contract, runtime boundary, schema reference, component rules, control selection, layout, timeline animation, setup/export, acceptance testing, renderer technique, and performance docs.
- Contract rules applied: Runtime shell ownership, schema-defined controls, product-output acceptance, native vector preview, editable background, Toolcraft playback timeline, persistent runtime state, export action ownership, and typed workload coverage.
- Decision: Create `signal-constellation` as a sibling app and implement a seeded SVG/Canvas procedural renderer without changing `path-packets` or copied runtime internals.
- Alternatives rejected: Overwriting the first tool; app-authored UI controls; DOM-per-particle rendering; Canvas-only preview; and WebGL complexity for the capped vector workload.
- State/output mapping: `signal.*` controls drive incoming curves; `pipeline.*` drives trunks and fans; `particles.*` drives emitted depth motion; `palette.*` and `appearance.background` drive preview and delivery paint; Toolcraft timeline progress drives the loop.
- Files changed: `src/app/app-schema.ts`, `src/app/signal-constellation.ts`, `src/app/product-renderer.tsx`, `src/app/export.ts`, `src/app/app-acceptance.ts`, `src/app/app-performance.ts`, `src/routes/index.tsx`, product tests, browser tests, specification, plan, package metadata, and this worklog.
- Verification: `npm run typecheck`, `npm test -- --run`, `npm run build`, browser acceptance, and targeted Playwright performance measurements completed.
- Skipped checks: None for product behavior, build, native dimensions, persistence, or browser acceptance.
- Risks: Long sequential software-rendered performance runs are sensitive to unrelated concurrent Chromium and desktop GPU load; renderer batching and practical hard limits reduce that exposure.

## Evidence

- Source reviewed: user-supplied still images, `specs/signal-constellation-spec.md`, `src/app/app-schema.ts`, `src/app/signal-constellation.ts`, `src/app/product-renderer.tsx`, and `src/app/export.ts`.
- Contract applied: renderer technique decision matrix, renderer layer inventory, render pipeline invalidation, workload fixtures, shared product observable checks, and runtime-owned playback/export controls.
- Evidence: The live browser at 70% zoom shows the complete fiber → pipeline → branch → particle composition; edited colors remain valid instead of turning the background or lines black.

## Verification

- Run: `npm run typecheck` passed.
- Run: `npm test -- --run` passed 289 tests.
- Run: `npm run build` passed.
- Browser: all 50 acceptance checks passed across the main run and targeted reruns after correcting discrete marker assertions.
- Verification: playwright-fallback browser performance checkpoint exercised declared scenario sources; dense animation plus representative export and control scenarios passed in targeted reruns.
- Fallback reason: no agent-controlled browser was available, so Playwright was used.
- Browser: local visual inspection passed at `http://127.0.0.1:3006/` with the native 1600×1200 product visible and animating.

## Risks

- Risk: The SVG preview and Canvas export share geometry math but use different raster/vector primitives; both paths are covered by model and browser checks.
- Risk: Full long-run timing can vary when other software-rendered browsers saturate the shared machine; the advertised live caps are intentionally practical.
