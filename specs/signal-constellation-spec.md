# Signal Constellation — Product Spec

## Goal

Create a separate Toolcraft procedural-motion app inspired by the supplied still
image: colored signal fibers fluctuate on the left, converge into central
pipelines, branch into channels, and emerge as particles that recede into depth.

## Visible Output

- A dark 4:3 composition with three continuous stages: fiber field, pipeline
  transport, and particle constellation.
- Many colored oscillating fibers converge into 2–5 horizontal pipelines.
- Each pipeline fans into thin branches before emitting colored particles.
- Particles drift rightward, disperse, shrink, and fade to imply distance.
- The same seed and settings always produce the same geometry.

## Product Controls

### Signal Field

- Seed: deterministic string.
- Fibers: continuous integer range 24–64; workload-sensitive.
- Amplitude: 4–34%.
- Frequency: 1–6 waves.
- Turbulence: 0–100%.
- Convergence: 45–92%.

### Pipelines

- Channels: discrete integer range 2–5.
- Branches: discrete integer range 3–9 per channel.
- Fan spread: 20–100%.
- Trunk length: 25–75%.
- Line width: 0.6–3.2 px.
- Glow: 0–100%.

### Particle Field

- Count: continuous integer range 80–240; workload-sensitive.
- Size: 2–14 px.
- Dispersion: 25–100%.
- Depth: 0–100%.
- Flow cycles: discrete integer range 1–4 per timeline loop.
- Trail: 0–100%.

### Signal Palette

- Five unlabeled free-form colors for the repeating fiber, branch, and particle
  palette.

### Required Runtime Sections

- Background: Include + background color.
- Image Export: PNG/JPG and 2K/4K/8K.
- Video Export: MP4/WebM and Current/4K.
- Sticky actions: Export Video and Export PNG.

## Control Section Inventory

| Section | Entity/workflow | Targets | Grouping reason |
| --- | --- | --- | --- |
| Signal Field | Incoming fiber geometry | `signal.seed`, `signal.fibers`, `signal.amplitude`, `signal.frequency`, `signal.turbulence`, `signal.convergence` | These values define the fluctuating input bundle and its convergence. |
| Pipelines | Central transport structure | `pipeline.channels`, `pipeline.branches`, `pipeline.fanSpread`, `pipeline.trunkLength`, `pipeline.lineWidth`, `pipeline.glow` | These values define channel trunks and downstream branching. |
| Particle Field | Emitted depth cloud | `particles.count`, `particles.size`, `particles.dispersion`, `particles.depth`, `particles.cycles`, `particles.trail` | These values define particle population, motion, and depth cues. |
| Signal Palette | Shared signal colors | `palette.1`–`palette.5` | One repeating color bank keeps all three visual stages connected. |
| Background | Product background | `export.includeBackground`, `appearance.background` | Required preview/export background behavior. |
| Image Export | Still delivery | `export.image.format`, `export.image.resolution` | Required still export options. |
| Video Export | Motion delivery | `export.video.format`, `export.video.resolution` | Required animation export options. |

All requested value models fit built-in Toolcraft controls; no custom controls are
required.

## Animation Intent Inventory

- Mode: Toolcraft playback timeline.
- Default loop duration: 8 seconds, chosen for a readable fiber-to-depth cycle.
- Direction: forward only.
- Seam: fiber phase and particle travel wrap modulo one; first and last frames
  stitch without reversing.
- Duration edits: change motion speed without changing the scene design.
- Scrub/export: preview and export read Toolcraft timeline loop progress.
- Viewport interactions: freeze non-essential animation updates during drag and
  zoom, then resume without changing playback state.

## Renderer Technique Decision Matrix

- Source representation: seeded procedural fiber, branch, and particle data.
- Product representation: vector paths, circles, and depth-scaled particles.
- Preview renderer: SVG, preserving crisp colored fibers and branches at native
  output dimensions.
- Export renderer: Canvas 2D using the same deterministic model.
- Alternative rejected: DOM is inefficient for hundreds of primitives; WebGL is
  unnecessary for the capped 64-fiber/240-particle vector workload unless
  measured performance disproves SVG.
- Fidelity risk: SVG and Canvas must share wave, branch, depth, and palette math.

Machine-checkable fields:

- `sourceRepresentation`: procedural-data
- `productRepresentation`: vector
- `previewRenderer`: svg
- `exportRenderer`: canvas-2d
- `rendererWorkload`: vector-output
- `rendererStrategy`: svg
- `whyNotAlternativeStrategies`: SVG keeps semantic paths crisp; DOM adds node
  overhead without vector benefits; WebGL/WebGPU adds complexity at the capped
  primitive count.
- `fidelityRisks`: animated SVG preview and Canvas export must share geometry and
  depth calculations.
- `performanceRisks`: worst-case frames update 64 fibers and 240 particles;
  base topology is memoized and viewport interaction freezes animation.

## Renderer Layer Inventory

- `backgroundLayer`: conditional SVG background; included for video.
- `productForegroundLayer`: fibers, pipelines, branches, particles, and optional
  glow/trails.
- `editingHandlesLayer`: none.
- `exportComposite`: Canvas 2D raster of the same procedural scene.

## Render Pipeline Inventory

1. `scene-model`
   - Kind: preprocess.
   - Runs on: main thread, memoized.
   - Inputs: seed, counts, convergence, pipeline topology, dispersion, canvas.
   - Cache key: all structural inputs.
   - Invalidated by: structural controls or canvas size.
2. `vector-preview`
   - Kind: SVG render.
   - Runs on: main thread.
   - Inputs: model, wave/style controls, palette, timeline progress.
   - Invalidated by: appearance/motion controls and timeline playback/scrub.
3. `export-composite`
   - Kind: Canvas 2D rasterization.
   - Runs on: main thread with frame yielding for video.
   - Inputs: model, delivery size/background, and timeline progress.
   - Invalidated by: export request only.

## State, Persistence, Layers, and Export

- Product state lives in Toolcraft values; transport lives in Toolcraft timeline.
- Persistence: localStorage for values, canvas, panels, and timeline.
- Layers: disabled because this is one procedural composition.
- Canvas sizing: editable output, default 4:3 at 1600×1200.
- SVG preview remains vector-native, so resolution scale is disabled.
- PNG/JPG uses Toolcraft image sizing and background helpers.
- Video uses Toolcraft video sizing, timeline duration, safe MIME fallback, and
  determinate frame progress.

## Verification

Verification tier: Tier 4.

Reason: Fresh sibling Toolcraft app with a custom animated renderer, timeline,
exports, persistence, acceptance coverage, and performance coverage.

Run:

- `npm run ai:check`
- `npm install`
- `npm run verify:final`
- Browser performance checkpoint (agent browser preferred; Playwright fallback)
- `npm run dev`
- Real-browser checks for controls, timeline, export, persistence, responsive
  layout, canvas drag/zoom stability, animation continuity, and visual depth

Skip:

- Layers checks because layers are intentionally disabled.
- Media upload checks because the source is procedural.
