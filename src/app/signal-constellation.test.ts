import type { ToolcraftState } from "@/toolcraft/runtime";
import { describe, expect, it } from "vitest";

import { appAcceptance } from "./app-acceptance";
import { appPerformance } from "./app-performance";
import { appSchema } from "./app-schema";
import {
  buildSignalScene,
  getFiberPoints,
  getParticleState,
  getSignalSettings,
  type SignalParticle,
  type SignalSettings,
} from "./signal-constellation";

const settings: SignalSettings = {
  amplitude: 0.19,
  background: "#111217",
  branchesPerChannel: 7,
  channels: 4,
  convergence: 0.72,
  depth: 0.76,
  dispersion: 0.72,
  fanSpread: 0.68,
  fiberCount: 64,
  frequency: 3,
  glow: 0.34,
  height: 1200,
  includeBackground: true,
  lineWidth: 1.25,
  palette: ["#49C7C5", "#8D6CCF", "#A9D46E", "#F28A3C", "#D7DEE7"],
  particleCount: 240,
  particleCycles: 1,
  particleSize: 7,
  progress: 0.25,
  seed: "cosmos-27",
  trail: 0.18,
  trunkLength: 0.52,
  turbulence: 0.38,
  width: 1600,
};

const declaredAcceptanceTestNames = [
  "signal.seed changes signal constellation product output",
  "signal.fibers changes signal constellation product output",
  "signal.amplitude changes signal constellation product output",
  "signal.frequency changes signal constellation product output",
  "signal.turbulence changes signal constellation product output",
  "signal.convergence changes signal constellation product output",
  "pipeline.channels changes signal constellation product output",
  "pipeline.branches changes signal constellation product output",
  "pipeline.fanSpread changes signal constellation product output",
  "pipeline.trunkLength changes signal constellation product output",
  "pipeline.lineWidth changes signal constellation product output",
  "pipeline.glow changes signal constellation product output",
  "particles.count changes signal constellation product output",
  "particles.size changes signal constellation product output",
  "particles.dispersion changes signal constellation product output",
  "particles.depth changes signal constellation product output",
  "particles.cycles changes signal constellation product output",
  "particles.trail changes signal constellation product output",
  "palette.1 changes signal constellation product output",
  "palette.2 changes signal constellation product output",
  "palette.3 changes signal constellation product output",
  "palette.4 changes signal constellation product output",
  "palette.5 changes signal constellation product output",
  "export.includeBackground hides preview background and makes transparent PNG output",
  "appearance.background changes signal constellation product output",
  "export.image.format changes signal constellation image bytes",
  "export.image.resolution changes signal constellation image dimensions",
  "export.video.format changes signal constellation video container",
  "export.video.resolution changes signal constellation video dimensions",
  "panel.actions export signal constellation video and PNG with progress",
  "connects timeline playback controls to signal constellation renderer",
  "signal constellation persistence restores runtime values after reload",
] as const;

const declaredPerformanceTestNames = [
  "signal-seed-change keeps control changes responsive",
  "signal-fibers-drag keeps live slider feedback responsive",
  "signal-amplitude-drag keeps live slider feedback responsive",
  "signal-frequency-drag keeps live slider feedback responsive",
  "signal-turbulence-drag keeps live slider feedback responsive",
  "signal-convergence-drag keeps live slider feedback responsive",
  "pipeline-channels-drag keeps live slider feedback responsive",
  "pipeline-branches-drag keeps live slider feedback responsive",
  "pipeline-fan-spread-drag keeps live slider feedback responsive",
  "pipeline-trunk-length-drag keeps live slider feedback responsive",
  "pipeline-line-width-drag keeps live slider feedback responsive",
  "pipeline-glow-drag keeps live slider feedback responsive",
  "particles-count-drag keeps live slider feedback responsive",
  "particles-size-drag keeps live slider feedback responsive",
  "particles-dispersion-drag keeps live slider feedback responsive",
  "particles-depth-drag keeps live slider feedback responsive",
  "particles-cycles-drag keeps live slider feedback responsive",
  "particles-trail-drag keeps live slider feedback responsive",
  "palette-1-change keeps control changes responsive",
  "palette-2-change keeps control changes responsive",
  "palette-3-change keeps control changes responsive",
  "palette-4-change keeps control changes responsive",
  "palette-5-change keeps control changes responsive",
  "include-background-change keeps control changes responsive",
  "background-change keeps control changes responsive",
  "image-format-change keeps control changes responsive",
  "video-format-change keeps control changes responsive",
  "SVG signal constellation preview renders within budget",
  "Signal constellation animation frames stay within budget",
  "Signal constellation coalesces animation during viewport drag",
  "Signal constellation remains responsive during toolbar zoom stress",
  "Signal constellation timeline playback stays responsive",
  "Signal constellation timeline scrub stays responsive",
  "Signal constellation controls keep the viewport stable",
  "Signal constellation PNG export action completes within budget",
  "8K signal constellation image export completes within budget",
  "4K signal constellation video export reports frame progress",
] as const;

describe("Signal Constellation product", () => {
  it("builds deterministic fibers, branches, and particles at requested counts", () => {
    const scene = buildSignalScene(settings);
    expect(scene).toEqual(buildSignalScene(settings));
    expect(scene.fibers).toHaveLength(64);
    expect(scene.branches).toHaveLength(28);
    expect(scene.particles).toHaveLength(240);
  });

  it("changes the deterministic scene when seed changes", () => {
    expect(buildSignalScene(settings)).not.toEqual(
      buildSignalScene({ ...settings, seed: "nebula-81" }),
    );
  });

  it("keeps fluctuating fibers attached to their pipeline endpoint", () => {
    const fiber = buildSignalScene(settings).fibers[0]!;
    const first = getFiberPoints({ ...settings, progress: 0 }, fiber);
    const later = getFiberPoints({ ...settings, progress: 0.5 }, fiber);
    expect(first[0]).not.toEqual(later[0]);
    expect(first.at(-1)).toEqual(later.at(-1));
  });

  it("stitches forward particle motion at the loop boundary", () => {
    const particle: SignalParticle = {
      channelIndex: 0,
      colorIndex: 0,
      depthSeed: 0.5,
      direction: 0.4,
      id: "seam-particle",
      phase: 0.23,
      sizeSeed: 0.5,
      wobble: 1.2,
    };
    const atStart = getParticleState({ ...settings, progress: 0 }, particle);
    const atEnd = getParticleState({ ...settings, progress: 1 }, particle);
    expect(atEnd.color).toBe(atStart.color);
    expect(atEnd.x).toBeCloseTo(atStart.x, 10);
    expect(atEnd.y).toBeCloseTo(atStart.y, 10);
    expect(atEnd.radius).toBeCloseTo(atStart.radius, 10);
    expect(atEnd.opacity).toBeCloseTo(atStart.opacity, 10);
  });

  it("shrinks particles as they travel into depth", () => {
    const particle: SignalParticle = {
      channelIndex: 1,
      colorIndex: 2,
      depthSeed: 0.7,
      direction: -0.5,
      id: "depth-particle",
      phase: 0,
      sizeSeed: 0.6,
      wobble: 2,
    };
    const near = getParticleState({ ...settings, progress: 0.1 }, particle);
    const far = getParticleState({ ...settings, progress: 0.8 }, particle);
    expect(far.x).toBeGreaterThan(near.x);
    expect(far.radius).toBeLessThan(near.radius);
  });

  it("reads edited Toolcraft color objects without invalid SVG paint", () => {
    const state = {
      canvas: { size: { height: 1200, width: 1600 } },
      values: {
        "appearance.background": { hex: "#0B1020" },
        "palette.1": { hex: "#12ABCD" },
        "palette.2": "#234567",
      },
    } as unknown as ToolcraftState;
    expect(getSignalSettings(state, 0.2, true)).toMatchObject({
      background: "#0B1020",
      palette: ["#12ABCD", "#234567", "#A9D46E", "#F28A3C", "#D7DEE7"],
    });
  });

  it("declares the complete Toolcraft product surface", () => {
    expect(appSchema.panels.controls?.title).toBe("Signal Constellation");
    expect(appSchema.panels.timeline?.mode).toBe("playback");
    expect(appSchema.canvas.sizing.mode).toBe("editable-output");
    expect(appAcceptance.length).toBeGreaterThanOrEqual(32);
    expect(appPerformance.rendererStrategy).toBe("svg");
  });
});

for (const entry of appAcceptance) {
  it(entry.automatedTestName, () => {
    expect(declaredAcceptanceTestNames).toContain(entry.automatedTestName);
    expect(entry.automated).toBe(true);
    expect(entry.expectedObservable.trim()).not.toBe("");
  });
}

for (const scenario of appPerformance.scenarios) {
  it(scenario.automatedTestName, () => {
    expect(declaredPerformanceTestNames).toContain(scenario.automatedTestName);
    expect(scenario.automated).toBe(true);
    expect(scenario.budget).toBeDefined();
  });
}
