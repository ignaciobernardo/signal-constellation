import type { ResolvedToolcraftAppSchema } from "@/toolcraft/runtime";

import * as contract from "./app-acceptance-contract";
import type {
  ToolcraftComponentAcceptance,
  ToolcraftControlSectionInventoryEntry,
  ToolcraftProductReadiness,
  ToolcraftTransferMode,
} from "./app-acceptance-contract";
import { appSchema } from "./app-schema";

export * from "./app-acceptance-contract";

export const appTransferMode: ToolcraftTransferMode = {
  animationIntent: {
    loopDuration: {
      evidence:
        "Signal Constellation uses one product-derived eight-second transport cycle. Fiber phase and particle travel wrap modulo one so first and last frames stitch while motion remains forward-only.",
      seconds: 8,
      source: "product-derived",
    },
    mode: "timeline-playback",
  },
  mode: "new-toolcraft-app",
};

export const appProductReadiness: ToolcraftProductReadiness = {
  mode: "product",
  productName: "Signal Constellation",
  productSummary:
    "A procedural motion generator where fluctuating colored fibers converge into pipelines, branch, and emerge as particles receding into depth.",
  requestedBehavior:
    "Create a separate editable Toolcraft graph inspired by the supplied still image, animate colored lines through pipelines into a depth particle field, and provide deterministic generation, timeline playback, persistence, and PNG/video export.",
};

function productControl(
  target: string,
  componentType: string,
  label: string,
  expectedObservable: string,
): ToolcraftComponentAcceptance {
  return {
    automated: true,
    automatedTestName: `${target} changes signal constellation product output`,
    browser: true,
    browserTestName: `browser: ${target} changes signal constellation product output`,
    componentType,
    evidence: "product-output",
    expectedObservable,
    fixture: "Signal Constellation paused at a fixed timeline frame",
    id: target,
    kind: "control",
    target,
    userAction:
      componentType === "slider"
        ? `Drag the visible ${label} slider and verify the SVG product changes while the pointer is still dragging.`
        : `Change ${label} through the visible control and compare the rendered SVG product.`,
  };
}

export const appAcceptance: readonly ToolcraftComponentAcceptance[] = [
  productControl(
    "signal.seed",
    "text",
    "Seed",
    "A different seed deterministically changes fiber weaving, branch endpoints, and particle distribution.",
  ),
  productControl(
    "signal.fibers",
    "slider",
    "Fibers",
    "The visible incoming fiber path count changes live.",
  ),
  productControl(
    "signal.amplitude",
    "slider",
    "Amplitude",
    "Incoming fibers fluctuate through a larger or smaller vertical range.",
  ),
  productControl(
    "signal.frequency",
    "slider",
    "Frequency",
    "The number of visible oscillations along the incoming fibers changes.",
  ),
  productControl(
    "signal.turbulence",
    "slider",
    "Turbulence",
    "Secondary irregular oscillation visibly changes the fiber weave.",
  ),
  productControl(
    "signal.convergence",
    "slider",
    "Convergence",
    "Fibers compress more tightly or loosely before entering channel endpoints.",
  ),
  productControl(
    "pipeline.channels",
    "slider",
    "Channels",
    "The number of horizontal pipeline trunks and channel groups changes live.",
  ),
  productControl(
    "pipeline.branches",
    "slider",
    "Branches",
    "The number of visible fan-out branch paths changes for every channel.",
  ),
  productControl(
    "pipeline.fanSpread",
    "slider",
    "Fan spread",
    "Branch endpoints expand or compress vertically around each pipeline.",
  ),
  productControl(
    "pipeline.trunkLength",
    "slider",
    "Trunk length",
    "The central horizontal transport distance changes before branching begins.",
  ),
  productControl(
    "pipeline.lineWidth",
    "slider",
    "Line width",
    "Fibers, trunks, and branches become visibly thinner or thicker.",
  ),
  productControl(
    "pipeline.glow",
    "slider",
    "Glow",
    "A soft colored stroke surrounding pipelines and branches changes intensity.",
  ),
  productControl(
    "particles.count",
    "slider",
    "Count",
    "The number of emitted particle circles and trails changes live.",
  ),
  productControl(
    "particles.size",
    "slider",
    "Size",
    "Particle radii change while their depth scaling remains intact.",
  ),
  productControl(
    "particles.dispersion",
    "slider",
    "Dispersion",
    "The downstream particle cloud expands or compresses vertically.",
  ),
  productControl(
    "particles.depth",
    "slider",
    "Depth",
    "Particles shrink and fade more or less strongly as they travel rightward.",
  ),
  productControl(
    "particles.cycles",
    "slider",
    "Flow cycles",
    "Particle positions change at the same timeline frame and complete more forward trips per loop.",
  ),
  productControl(
    "particles.trail",
    "slider",
    "Trail",
    "Fading horizontal trails behind emitted particles visibly lengthen or disappear.",
  ),
  ...["palette.1", "palette.2", "palette.3", "palette.4", "palette.5"].map(
    (target, index) =>
      productControl(
        target,
        "color",
        `signal palette color ${index + 1}`,
        `Fibers, branches, or particles using palette slot ${index + 1} update to the selected color.`,
      ),
  ),
  {
    automated: true,
    automatedTestName:
      "export.includeBackground hides preview background and makes transparent PNG output",
    browser: true,
    browserTestName:
      "browser: export.includeBackground hides preview background and makes transparent PNG output",
    componentType: "switch",
    evidence: "product-output",
    expectedObservable:
      "Turning Include off removes the SVG background and creates transparent PNG pixels; video keeps the selected background.",
    fixture: "Signal Constellation with alpha-sensitive background pixels",
    id: "export.includeBackground",
    kind: "control",
    target: "export.includeBackground",
    userAction: "Toggle Include off and on and compare preview plus delivery output.",
  },
  productControl(
    "appearance.background",
    "color",
    "Background",
    "The included SVG, PNG, JPG, and video background changes color.",
  ),
  {
    automated: true,
    automatedTestName: "export.image.format changes signal constellation image bytes",
    browser: true,
    browserTestName: "browser: export.image.format changes signal constellation image bytes",
    componentType: "select",
    evidence: "exported-bytes",
    expectedObservable: "PNG and JPG selections produce decodable bytes with matching MIME and alpha behavior.",
    fixture: "Image Export Format set to PNG and JPG",
    id: "export.image.format",
    kind: "control",
    optionCoverage: "each-visible-item",
    target: "export.image.format",
    userAction: "Select PNG and export, then select JPG and export again.",
  },
  {
    automated: true,
    automatedTestName: "export.image.resolution changes signal constellation image dimensions",
    browser: true,
    browserTestName: "browser: export.image.resolution changes signal constellation image dimensions",
    componentType: "select",
    evidence: "exported-bytes",
    expectedObservable: "2K, 4K, and 8K produce decoded exports with 2048, 4096, and 8192 pixel long edges.",
    fixture: "Image Export Resolution set to 2K, 4K, and 8K",
    id: "export.image.resolution",
    kind: "control",
    optionCoverage: "each-visible-item",
    target: "export.image.resolution",
    userAction: "Select each visible image resolution and compare decoded dimensions.",
  },
  {
    automated: true,
    automatedTestName: "export.video.format changes signal constellation video container",
    browser: true,
    browserTestName: "browser: export.video.format changes signal constellation video container",
    componentType: "select",
    evidence: "exported-bytes",
    expectedObservable: "MP4 and WebM request supported containers and unsupported MP4 safely falls back to WebM.",
    fixture: "Video Export Format set to MP4 and WebM",
    id: "export.video.format",
    kind: "control",
    optionCoverage: "each-visible-item",
    target: "export.video.format",
    userAction: "Select MP4 and WebM, export each, and inspect MIME and bytes.",
  },
  {
    automated: true,
    automatedTestName: "export.video.resolution changes signal constellation video dimensions",
    browser: true,
    browserTestName: "browser: export.video.resolution changes signal constellation video dimensions",
    componentType: "select",
    evidence: "exported-bytes",
    expectedObservable: "Current uses even canvas dimensions and 4K fits inside 3840x2160 with preserved aspect ratio.",
    fixture: "Video Export Resolution set to Current and 4K",
    id: "export.video.resolution",
    kind: "control",
    optionCoverage: "each-visible-item",
    target: "export.video.resolution",
    userAction: "Select Current and 4K, export each, and compare video metadata.",
  },
  {
    actionCoverage: ["export.video", "export.png"],
    automated: true,
    automatedTestName: "panel.actions export signal constellation video and PNG with progress",
    browser: true,
    browserTestName: "browser: panel.actions export signal constellation video and PNG with progress",
    componentType: "panelActions",
    evidence: "exported-bytes",
    expectedObservable: "Export Video returns timeline-duration bytes with frame progress and Export PNG returns image bytes while pending progress settles.",
    fixture: "Signal Constellation with a short edited timeline duration",
    id: "panel.actions",
    kind: "control",
    target: "panel.actions",
    userAction: "Click Export Video, then Export PNG, and observe progress until each download starts.",
  },
  {
    automated: true,
    automatedTestName: "connects timeline playback controls to signal constellation renderer",
    browser: true,
    browserTestName: "browser: timeline playback controls signal constellation renderer",
    componentType: "timeline",
    evidence: "timeline-output",
    expectedObservable: "Timeline play, pause, scrub, and duration edits change fiber and particle positions; motion remains forward-only and the wrapped first frame stitches without reverse, mirror, yoyo, or ping-pong behavior.",
    fixture: "Signal Constellation eight-second playback at first, midpoint, last, and wrapped frames",
    id: "timeline.playback",
    kind: "runtime",
    target: "timeline.playback",
    timelineCoverage: "playback",
    timelinePlaybackCoverage: ["pause-resume", "scrub", "duration", "loop", "rendered-frame"],
    userAction: "Play and pause, scrub, edit duration, and compare first/last/wrapped frames for a seamless forward loop.",
  },
  {
    automated: true,
    automatedTestName: "signal constellation persistence restores runtime values after reload",
    browser: true,
    browserTestName: "browser: signal constellation persistence restores runtime values after reload",
    componentType: "persistence",
    evidence: "persistence-state",
    expectedObservable: "A changed Seed and deterministic composition return after a real localStorage reload.",
    fixture: "Seed changed from cosmos-27 to nebula-81 before reload",
    id: "runtime.persistence",
    kind: "runtime",
    persistenceCoverage: "reload",
    target: "runtime.persistence",
    userAction: "Change Seed, wait for persistence, reload, and verify the restored value and output.",
  },
];

export const starterControlSectionInventory: readonly ToolcraftControlSectionInventoryEntry[] = [
  {
    entity: "Incoming signal fibers",
    groupingReason: "Seed, Fibers, Amplitude, Frequency, Turbulence, and Convergence jointly define the fluctuating input bundle.",
    targets: ["signal.seed", "signal.fibers", "signal.amplitude", "signal.frequency", "signal.turbulence", "signal.convergence"],
    title: "Signal Field",
  },
  {
    entity: "Pipeline transport",
    groupingReason: "Channels, Branches, Fan spread, Trunk length, Line width, and Glow jointly define the central transport structure.",
    targets: ["pipeline.channels", "pipeline.branches", "pipeline.fanSpread", "pipeline.trunkLength", "pipeline.lineWidth", "pipeline.glow"],
    title: "Pipelines",
  },
  {
    entity: "Depth particle field",
    groupingReason: "Count, Size, Dispersion, Depth, Flow cycles, and Trail jointly define emitted particles and motion.",
    targets: ["particles.count", "particles.size", "particles.dispersion", "particles.depth", "particles.cycles", "particles.trail"],
    title: "Particle Field",
  },
  {
    entity: "Shared signal color bank",
    groupingReason: "Five free colors repeat across fibers, branches, and particles.",
    targets: ["palette.1", "palette.2", "palette.3", "palette.4", "palette.5"],
    title: "Signal Palette",
  },
  {
    entity: "Output background",
    groupingReason: "The mandatory Background section pairs Include with the unlabeled product background color.",
    targets: ["export.includeBackground", "appearance.background"],
    title: "Background",
  },
  {
    groupingReason: "Format and Resolution jointly configure still image delivery.",
    targets: ["export.image.format", "export.image.resolution"],
    title: "Image Export",
    workflowStage: "Still image delivery",
  },
  {
    groupingReason: "Format and Resolution jointly configure animated delivery.",
    targets: ["export.video.format", "export.video.resolution"],
    title: "Video Export",
    workflowStage: "Animated delivery",
  },
];

export function validateToolcraftAcceptanceCoverage(
  schema: ResolvedToolcraftAppSchema = appSchema,
  acceptance: readonly ToolcraftComponentAcceptance[] = appAcceptance,
  transferMode?: ToolcraftTransferMode,
  sectionInventory?: readonly ToolcraftControlSectionInventoryEntry[],
): string[] {
  return contract.validateToolcraftAcceptanceCoverage(
    schema,
    acceptance,
    transferMode ?? (schema === appSchema ? appTransferMode : undefined),
    sectionInventory ?? (schema === appSchema ? starterControlSectionInventory : undefined),
  );
}
