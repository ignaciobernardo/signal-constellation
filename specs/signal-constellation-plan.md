# Signal Constellation — Implementation Plan

## Files and Behavior

1. Scaffold `signal-constellation` as a sibling generated Toolcraft app without
   modifying `path-packets` or copied runtime files.
2. Update project identity in `package.json`, `index.html`, persistence keys, and
   app-facing metadata.
3. Replace product files under `src/app`:
   - `app-schema.ts`: Signal Field, Pipelines, Particle Field, Signal Palette,
     playback timeline, persistence, export settings, and sticky actions.
   - `signal-constellation.ts`: seeded model construction, fluctuating fibers,
     channel/branch geometry, particle depth evaluation, color normalization,
     and shared Canvas 2D drawing.
   - `product-renderer.tsx`: animated native-resolution SVG driven by Toolcraft
     timeline progress with viewport interaction coalescing.
   - `export.ts`: PNG/JPG and timestamped/fallback MediaRecorder delivery.
   - `app-acceptance.ts`: readiness, inventory, timeline, persistence, controls,
     exports, and product-observable rows.
   - `app-performance.ts`: SVG technique matrix, typed pipeline, all-control
     responsiveness, dense workloads, animation, viewport, and export scenarios.
4. Keep `src/routes/index.tsx` thin and route sticky actions through
   `onPanelAction`.
5. Replace inherited Path Packets unit/e2e files with Signal Constellation tests.
6. Replace `docs/toolcraft/agent-worklog.md` with product-specific decisions,
   reference evidence, state mapping, verification, and risks.

## Acceptance and Performance Coverage

- Every visible product control changes the SVG/Canvas product or delivery path.
- Fiber fluctuation, convergence, channel count, fan branches, particle depth,
  particle dispersion, and shared palette are semantically asserted.
- Timeline play/pause, scrub, duration, seamless loop, and viewport coalescing are
  proven through real UI.
- localStorage reload restores a real user setting.
- PNG/JPG, 2K/4K/8K, background alpha, MP4/WebM fallback, Current/4K, timeline
  duration, bytes, and progress are covered.
- Stress fixtures cover 64 fibers, 5 channels, 9 branches per channel, 240
  particles, animation frames, viewport drag/zoom, and export paths.

## Completion Commands

1. `npm run ai:check`
2. `npm install`
3. `npm run verify:final`
4. Agent-controlled browser performance checkpoint, or `npm run verify:perf`
   only because no agent-browser performance runner is available.
5. `npm run dev`
