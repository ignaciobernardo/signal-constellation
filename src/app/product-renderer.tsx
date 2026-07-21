"use client";

import * as React from "react";

import {
  getToolcraftTimelineLoopProgress,
  shouldIncludeToolcraftPreviewBackground,
} from "@/toolcraft/runtime";
import { useToolcraft } from "@/toolcraft/runtime/react";

import {
  branchPath,
  buildSignalScene,
  getBranchGeometry,
  getChannelYs,
  getFiberPoints,
  getParticleState,
  getSignalSettings,
  getStagePositions,
  pointsPath,
} from "./signal-constellation";

function circlePath(x: number, y: number, radius: number): string {
  return [
    `M ${x - radius} ${y}`,
    `a ${radius} ${radius} 0 1 0 ${radius * 2} 0`,
    `a ${radius} ${radius} 0 1 0 ${-radius * 2} 0`,
  ].join(" ");
}

export function SignalConstellationCanvas(): React.JSX.Element {
  const { state } = useToolcraft();
  const progress = getToolcraftTimelineLoopProgress(state.timeline);
  const frozenProgressRef = React.useRef(progress);
  const [isInteracting, setIsInteracting] = React.useState(false);

  if (!isInteracting) frozenProgressRef.current = progress;
  const renderedProgress = isInteracting ? frozenProgressRef.current : progress;
  const includeBackground = shouldIncludeToolcraftPreviewBackground({ state });
  const settings = getSignalSettings(state, renderedProgress, includeBackground);
  const scene = React.useMemo(() => buildSignalScene(settings), [
    settings.branchesPerChannel,
    settings.channels,
    settings.fiberCount,
    settings.height,
    settings.particleCount,
    settings.seed,
    settings.width,
  ]);
  const channelYs = getChannelYs(settings);
  const stages = getStagePositions(settings);
  const branchBatches = React.useMemo(
    () =>
      settings.palette.map((color, colorIndex) => {
        const members = scene.branches.filter(
          (branch) => branch.colorIndex === colorIndex,
        );
        return {
          color,
          emitterPath: members
            .map((branch) => {
              const end = getBranchGeometry(settings, branch).end;
              return circlePath(end.x, end.y, settings.lineWidth * 1.65);
            })
            .join(" "),
          id: `branch-batch-${colorIndex}`,
          path: members.map((branch) => branchPath(settings, branch)).join(" "),
        };
      }),
    [
      scene.branches,
      settings.branchesPerChannel,
      settings.channels,
      settings.fanSpread,
      settings.height,
      settings.lineWidth,
      settings.palette.join(","),
      settings.trunkLength,
      settings.width,
    ],
  );
  const paletteKey = settings.palette.join(",");
  const particleStates = React.useMemo(
    () =>
      scene.particles.map((particle) => ({
        colorIndex: particle.colorIndex,
        id: particle.id,
        state: getParticleState(settings, particle),
      })),
    [
      scene.particles,
      paletteKey,
      settings.channels,
      settings.convergence,
      settings.depth,
      settings.dispersion,
      settings.height,
      settings.particleCycles,
      settings.particleSize,
      settings.progress,
      settings.trail,
      settings.trunkLength,
      settings.width,
    ],
  );
  const fiberPaths = React.useMemo(
    () =>
      settings.palette.map((_, colorIndex) =>
        scene.fibers
          .filter((fiber) => fiber.colorIndex === colorIndex)
          .map((fiber) => pointsPath(getFiberPoints(settings, fiber)))
          .join(" "),
      ),
    [
      scene.fibers,
      settings.amplitude,
      settings.channels,
      settings.convergence,
      settings.frequency,
      settings.height,
      settings.progress,
      settings.turbulence,
      settings.width,
    ],
  );
  const particleBuckets = React.useMemo(() => {
    const membersByBucket = Array.from(
      { length: settings.palette.length * 5 },
      () => [] as typeof particleStates,
    );
    for (const particle of particleStates) {
      const depthBucket = Math.min(
        4,
        Math.floor((1 - particle.state.opacity) * 5),
      );
      membersByBucket[particle.colorIndex * 5 + depthBucket]!.push(particle);
    }
    return settings.palette.flatMap((color, colorIndex) =>
      Array.from({ length: 5 }, (_, depthBucket) => {
        const members = membersByBucket[colorIndex * 5 + depthBucket]!;
        return {
          circlePath: members
            .map(({ state: particle }) =>
              circlePath(particle.x, particle.y, particle.radius),
            )
            .join(" "),
          color,
          id: `${colorIndex}-${depthBucket}`,
          opacity:
            members.length === 0
              ? 0
              : members.reduce(
                  (sum, particle) => sum + particle.state.opacity,
                  0,
                ) / members.length,
          trailOpacity:
            members.length === 0
              ? 0
              : members.reduce(
                  (sum, particle) => sum + particle.state.trailOpacity,
                  0,
                ) / members.length,
          trailPath: members
            .map(
              ({ state: particle }) =>
                `M ${particle.trailStartX} ${particle.y} L ${particle.x} ${particle.y}`,
            )
            .join(" "),
        };
      }),
    );
  }, [paletteKey, particleStates]);
  const signature = [
    settings.seed,
    settings.fiberCount,
    settings.amplitude,
    settings.frequency,
    settings.turbulence,
    settings.convergence,
    settings.channels,
    settings.branchesPerChannel,
    settings.fanSpread,
    settings.trunkLength,
    settings.lineWidth,
    settings.glow,
    settings.particleCount,
    settings.particleSize,
    settings.dispersion,
    settings.depth,
    settings.particleCycles,
    settings.trail,
    settings.palette.join(","),
    settings.background,
    settings.includeBackground,
    renderedProgress.toFixed(4),
  ].join("|");

  const svgRef = React.useRef<SVGSVGElement | null>(null);
  React.useEffect(() => {
    const viewport = svgRef.current?.closest<HTMLElement>(
      '[data-slot="toolcraft-runtime-canvas"]',
    );
    if (!viewport) return;
    const begin = () => setIsInteracting(true);
    const end = () => setIsInteracting(false);
    viewport.addEventListener("pointerdown", begin);
    viewport.addEventListener("pointercancel", end);
    viewport.addEventListener("pointerup", end);
    return () => {
      viewport.removeEventListener("pointerdown", begin);
      viewport.removeEventListener("pointercancel", end);
      viewport.removeEventListener("pointerup", end);
    };
  }, []);

  React.useEffect(() => {
    let timer: number | undefined;
    const beginZoom = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest("button")?.getAttribute("aria-label")?.startsWith("Zoom ")) return;
      window.clearTimeout(timer);
      setIsInteracting(true);
    };
    const endZoom = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (!target.closest("button")?.getAttribute("aria-label")?.startsWith("Zoom ")) return;
      timer = window.setTimeout(() => setIsInteracting(false), 80);
    };
    document.addEventListener("pointerdown", beginZoom, true);
    document.addEventListener("pointerup", endZoom, true);
    return () => {
      document.removeEventListener("pointerdown", beginZoom, true);
      document.removeEventListener("pointerup", endZoom, true);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <svg
      aria-label="Procedural signal constellation"
      className="block size-full"
      data-signal-frame={renderedProgress.toFixed(4)}
      data-signal-signature={signature}
      data-testid="signal-constellation-svg"
      data-toolcraft-product-output="signal-constellation"
      preserveAspectRatio="none"
      ref={svgRef}
      role="img"
      style={{ height: "100%", width: "100%" }}
      viewBox={`0 0 ${settings.width} ${settings.height}`}
    >
      {settings.includeBackground ? (
        <rect
          data-signal-background=""
          fill={settings.background}
          height={settings.height}
          width={settings.width}
        />
      ) : null}

      <g
        data-signal-fiber-count={scene.fibers.length}
        data-signal-fibers=""
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={settings.lineWidth * 0.72}
      >
        {fiberPaths.map((path, colorIndex) => (
          <path
            d={path}
            key={`fiber-batch-${colorIndex}`}
            opacity={0.26}
            stroke={settings.palette[colorIndex]}
          />
        ))}
      </g>

      <g
        data-signal-glow=""
        fill="none"
        opacity={settings.glow * 0.08}
        strokeLinecap="round"
        strokeWidth={settings.lineWidth * (4 + settings.glow * 7)}
      >
        {channelYs.map((y, index) => (
          <line
            key={`pipeline-glow-${index}`}
            stroke={settings.palette[index % settings.palette.length]}
            x1={stages.pipelineStartX}
            x2={stages.branchOriginX}
            y1={y}
            y2={y}
          />
        ))}
        {branchBatches.map((batch) => (
          <path
            d={batch.path}
            key={`glow-${batch.id}`}
            stroke={batch.color}
          />
        ))}
      </g>

      <g
        data-signal-pipelines=""
        fill="none"
        opacity={0.62}
        strokeLinecap="round"
        strokeWidth={settings.lineWidth}
      >
        {channelYs.map((y, index) => (
          <React.Fragment key={`pipeline-${index}`}>
            <line
              stroke={settings.palette[index % settings.palette.length]}
              x1={stages.pipelineStartX}
              x2={stages.branchOriginX}
              y1={y}
              y2={y}
            />
            <circle
              cx={stages.pipelineStartX}
              cy={y}
              fill={settings.palette[index % settings.palette.length]}
              r={settings.lineWidth * 2.7}
              stroke="none"
            />
          </React.Fragment>
        ))}
      </g>

      <g
        data-signal-branch-count={scene.branches.length}
        data-signal-branches=""
        fill="none"
        strokeLinecap="round"
        strokeWidth={settings.lineWidth}
      >
        {branchBatches.map((batch) => (
          <React.Fragment key={batch.id}>
            <path d={batch.path} opacity={0.5} stroke={batch.color} />
            <path
              d={batch.emitterPath}
              fill={batch.color}
              opacity={0.76}
              stroke="none"
            />
          </React.Fragment>
        ))}
      </g>

      <g
        data-signal-particle-count={scene.particles.length}
        data-signal-particles=""
      >
        {particleBuckets.map((bucket) => (
          <React.Fragment key={bucket.id}>
            <path
              d={bucket.trailPath}
              fill="none"
              opacity={bucket.trailOpacity}
              stroke={bucket.color}
              strokeLinecap="round"
              strokeWidth={Math.max(0.5, settings.particleSize * 0.2)}
            />
            <path
              d={bucket.circlePath}
              fill={bucket.color}
              opacity={bucket.opacity}
            />
          </React.Fragment>
        ))}
      </g>
    </svg>
  );
}
