import type { ToolcraftState } from "@/toolcraft/runtime";

export type Point = { x: number; y: number };

export type SignalSettings = {
  amplitude: number;
  background: string;
  branchesPerChannel: number;
  channels: number;
  convergence: number;
  depth: number;
  dispersion: number;
  fanSpread: number;
  fiberCount: number;
  frequency: number;
  glow: number;
  height: number;
  includeBackground: boolean;
  lineWidth: number;
  palette: string[];
  particleCount: number;
  particleCycles: number;
  particleSize: number;
  progress: number;
  seed: string;
  trail: number;
  trunkLength: number;
  turbulence: number;
  width: number;
};

export type SignalFiber = {
  channelIndex: number;
  colorIndex: number;
  endOffset: number;
  id: string;
  phase: number;
  secondaryPhase: number;
  startY: number;
};

export type SignalBranch = {
  channelIndex: number;
  colorIndex: number;
  endXNoise: number;
  endYNoise: number;
  id: string;
  spreadPosition: number;
};

export type SignalParticle = {
  channelIndex: number;
  colorIndex: number;
  depthSeed: number;
  direction: number;
  id: string;
  phase: number;
  sizeSeed: number;
  wobble: number;
};

export type SignalScene = {
  branches: SignalBranch[];
  fibers: SignalFiber[];
  particles: SignalParticle[];
};

export type ParticleState = {
  color: string;
  opacity: number;
  radius: number;
  trailOpacity: number;
  trailStartX: number;
  x: number;
  y: number;
};

export type StagePositions = {
  branchEndX: number;
  branchOriginX: number;
  fiberEndX: number;
  fiberStartX: number;
  particleStartX: number;
  pipelineStartX: number;
};

const TAU = Math.PI * 2;

function numberValue(state: ToolcraftState, target: string, fallback: number): number {
  const value = Number(state.values[target]);
  return Number.isFinite(value) ? value : fallback;
}

function colorValue(state: ToolcraftState, target: string, fallback: string): string {
  const value = state.values[target];
  const candidate =
    typeof value === "string"
      ? value
      : value &&
          typeof value === "object" &&
          "hex" in value &&
          typeof value.hex === "string"
        ? value.hex
        : "";
  return /^#[0-9a-f]{6}$/i.test(candidate) ? candidate : fallback;
}

export function getSignalSettings(
  state: ToolcraftState,
  progress: number,
  includeBackground: boolean,
): SignalSettings {
  return {
    amplitude: numberValue(state, "signal.amplitude", 19) / 100,
    background: colorValue(state, "appearance.background", "#111217"),
    branchesPerChannel: Math.round(numberValue(state, "pipeline.branches", 6)),
    channels: Math.round(numberValue(state, "pipeline.channels", 4)),
    convergence: numberValue(state, "signal.convergence", 72) / 100,
    depth: numberValue(state, "particles.depth", 76) / 100,
    dispersion: numberValue(state, "particles.dispersion", 72) / 100,
    fanSpread: numberValue(state, "pipeline.fanSpread", 68) / 100,
    fiberCount: Math.round(numberValue(state, "signal.fibers", 48)),
    frequency: numberValue(state, "signal.frequency", 3),
    glow: numberValue(state, "pipeline.glow", 34) / 100,
    height: Math.max(1, state.canvas.size.height),
    includeBackground,
    lineWidth: numberValue(state, "pipeline.lineWidth", 1.25),
    palette: [
      colorValue(state, "palette.1", "#49C7C5"),
      colorValue(state, "palette.2", "#8D6CCF"),
      colorValue(state, "palette.3", "#A9D46E"),
      colorValue(state, "palette.4", "#F28A3C"),
      colorValue(state, "palette.5", "#D7DEE7"),
    ],
    particleCount: Math.round(numberValue(state, "particles.count", 160)),
    particleCycles: Math.round(numberValue(state, "particles.cycles", 1)),
    particleSize: numberValue(state, "particles.size", 7),
    progress,
    seed: String(state.values["signal.seed"] ?? "cosmos-27"),
    trail: numberValue(state, "particles.trail", 18) / 100,
    trunkLength: numberValue(state, "pipeline.trunkLength", 52) / 100,
    turbulence: numberValue(state, "signal.turbulence", 38) / 100,
    width: Math.max(1, state.canvas.size.width),
  };
}

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function randomFactory(seed: string): () => number {
  let state = hashSeed(seed) || 1;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

export function getChannelYs(settings: SignalSettings): number[] {
  const span = settings.height * 0.34;
  if (settings.channels <= 1) return [settings.height / 2];
  return Array.from(
    { length: settings.channels },
    (_, index) =>
      settings.height / 2 - span / 2 + (span * index) / (settings.channels - 1),
  );
}

export function getStagePositions(settings: SignalSettings): StagePositions {
  const fiberEndX = settings.width * (0.39 + settings.convergence * 0.055);
  const pipelineStartX = fiberEndX + settings.width * 0.035;
  const branchOriginX =
    pipelineStartX + settings.width * (0.105 + settings.trunkLength * 0.13);
  const branchEndX = branchOriginX + settings.width * 0.12;
  return {
    branchEndX,
    branchOriginX,
    fiberEndX,
    fiberStartX: settings.width * 0.015,
    particleStartX: branchEndX + settings.width * 0.015,
    pipelineStartX,
  };
}

export function buildSignalScene(settings: SignalSettings): SignalScene {
  const random = randomFactory(
    [
      settings.seed,
      settings.width,
      settings.height,
      settings.fiberCount,
      settings.channels,
      settings.branchesPerChannel,
      settings.particleCount,
    ].join("|"),
  );

  const fibers = Array.from({ length: settings.fiberCount }, (_, index) => ({
    channelIndex: Math.min(
      settings.channels - 1,
      Math.floor(random() * settings.channels),
    ),
    colorIndex: (index + Math.floor(random() * settings.palette.length)) % settings.palette.length,
    endOffset: random() - 0.5,
    id: `fiber-${index}`,
    phase: random() * TAU,
    secondaryPhase: random() * TAU,
    startY:
      settings.height *
      (0.08 + (0.84 * (index + 0.35 + random() * 0.3)) / settings.fiberCount),
  }));

  const branches = Array.from(
    { length: settings.channels * settings.branchesPerChannel },
    (_, index) => {
      const channelIndex = Math.floor(index / settings.branchesPerChannel);
      const branchIndex = index % settings.branchesPerChannel;
      return {
        channelIndex,
        colorIndex: (channelIndex + branchIndex) % settings.palette.length,
        endXNoise: random(),
        endYNoise: random() - 0.5,
        id: `branch-${channelIndex}-${branchIndex}`,
        spreadPosition:
          settings.branchesPerChannel <= 1
            ? 0
            : branchIndex / (settings.branchesPerChannel - 1) - 0.5,
      };
    },
  );

  const particles = Array.from({ length: settings.particleCount }, (_, index) => ({
    channelIndex: Math.floor(random() * settings.channels),
    colorIndex: (index + Math.floor(random() * settings.palette.length)) % settings.palette.length,
    depthSeed: random(),
    direction: random() * 2 - 1,
    id: `particle-${index}`,
    phase: random(),
    sizeSeed: random(),
    wobble: random() * TAU,
  }));

  return { branches, fibers, particles };
}

function smoothstep(value: number): number {
  return value * value * (3 - 2 * value);
}

function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function getFiberPoints(
  settings: SignalSettings,
  fiber: SignalFiber,
  sampleCount = 18,
): Point[] {
  const channelYs = getChannelYs(settings);
  const stages = getStagePositions(settings);
  const endY =
    channelYs[fiber.channelIndex]! + fiber.endOffset * settings.height * 0.034;
  const amplitude = settings.height * settings.amplitude;

  return Array.from({ length: sampleCount }, (_, index) => {
    const t = index / (sampleCount - 1);
    const convergence = smoothstep(t);
    const envelope = (1 - t) ** (0.5 + settings.convergence * 0.9);
    const primary =
      Math.sin(
        t * TAU * settings.frequency +
          fiber.phase +
          settings.progress * TAU,
      ) *
      amplitude *
      envelope;
    const secondary =
      Math.sin(
        t * TAU * (settings.frequency * 1.83 + 0.35) +
          fiber.secondaryPhase -
          settings.progress * TAU * 0.62,
      ) *
      amplitude *
      settings.turbulence *
      0.48 *
      envelope;

    return {
      x: lerp(stages.fiberStartX, stages.fiberEndX, t),
      y: lerp(fiber.startY, endY, convergence) + primary + secondary,
    };
  });
}

export function pointsPath(points: readonly Point[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0]!.x.toFixed(2)} ${points[0]!.y.toFixed(2)}`;
  const commands = [`M ${points[0]!.x.toFixed(2)} ${points[0]!.y.toFixed(2)}`];
  for (let index = 1; index < points.length - 1; index += 1) {
    const point = points[index]!;
    const next = points[index + 1]!;
    commands.push(
      `Q ${point.x.toFixed(2)} ${point.y.toFixed(2)} ${((point.x + next.x) / 2).toFixed(2)} ${((point.y + next.y) / 2).toFixed(2)}`,
    );
  }
  const penultimate = points.at(-2)!;
  const last = points.at(-1)!;
  commands.push(
    `Q ${penultimate.x.toFixed(2)} ${penultimate.y.toFixed(2)} ${last.x.toFixed(2)} ${last.y.toFixed(2)}`,
  );
  return commands.join(" ");
}

export function getBranchGeometry(
  settings: SignalSettings,
  branch: SignalBranch,
): { c1: Point; c2: Point; end: Point; start: Point } {
  const channelY = getChannelYs(settings)[branch.channelIndex]!;
  const stages = getStagePositions(settings);
  const spread = settings.height * 0.31 * settings.fanSpread;
  const end = {
    x: stages.branchEndX + branch.endXNoise * settings.width * 0.035,
    y:
      channelY +
      branch.spreadPosition * spread +
      branch.endYNoise * settings.height * 0.025,
  };
  const start = { x: stages.branchOriginX, y: channelY };
  return {
    c1: { x: lerp(start.x, end.x, 0.38), y: channelY },
    c2: { x: lerp(start.x, end.x, 0.74), y: lerp(channelY, end.y, 0.82) },
    end,
    start,
  };
}

export function branchPath(settings: SignalSettings, branch: SignalBranch): string {
  const geometry = getBranchGeometry(settings, branch);
  return `M ${geometry.start.x.toFixed(2)} ${geometry.start.y.toFixed(2)} C ${geometry.c1.x.toFixed(2)} ${geometry.c1.y.toFixed(2)}, ${geometry.c2.x.toFixed(2)} ${geometry.c2.y.toFixed(2)}, ${geometry.end.x.toFixed(2)} ${geometry.end.y.toFixed(2)}`;
}

export function getParticleState(
  settings: SignalSettings,
  particle: SignalParticle,
): ParticleState {
  const stages = getStagePositions(settings);
  const channelY = getChannelYs(settings)[particle.channelIndex]!;
  const phase = (settings.progress * settings.particleCycles + particle.phase) % 1;
  const travel = smoothstep(phase);
  const availableWidth = settings.width - stages.particleStartX - settings.width * 0.025;
  const spread = settings.height * (0.055 + settings.dispersion * 0.36);
  const depthScale = 1 - settings.depth * travel * 0.72;
  const edgeFade = Math.min(1, phase * 9, (1 - phase) * 7);
  const y =
    channelY +
    particle.direction * spread * travel ** 1.28 +
    Math.sin(phase * TAU * 1.5 + particle.wobble) *
      settings.height *
      0.012 *
      settings.turbulence;
  const radius =
    settings.particleSize * (0.48 + particle.sizeSeed * 0.95) * depthScale;
  const opacity =
    (0.34 + particle.depthSeed * 0.62) *
    (1 - settings.depth * travel * 0.55) *
    edgeFade;
  const x = stages.particleStartX + availableWidth * travel;

  return {
    color: settings.palette[particle.colorIndex]!,
    opacity,
    radius: Math.max(0.4, radius),
    trailOpacity: opacity * settings.trail * 0.42,
    trailStartX: Math.max(stages.particleStartX, x - settings.width * 0.045 * settings.trail * depthScale),
    x,
    y,
  };
}

function tracePolyline(
  context: CanvasRenderingContext2D,
  points: readonly Point[],
): void {
  if (points.length === 0) return;
  context.beginPath();
  context.moveTo(points[0]!.x, points[0]!.y);
  for (let index = 1; index < points.length - 1; index += 1) {
    const point = points[index]!;
    const next = points[index + 1]!;
    context.quadraticCurveTo(
      point.x,
      point.y,
      (point.x + next.x) / 2,
      (point.y + next.y) / 2,
    );
  }
  const penultimate = points.at(-2)!;
  const last = points.at(-1)!;
  context.quadraticCurveTo(penultimate.x, penultimate.y, last.x, last.y);
  context.stroke();
}

export function drawSignalConstellation(
  context: CanvasRenderingContext2D,
  settings: SignalSettings,
): void {
  const scene = buildSignalScene(settings);
  const channelYs = getChannelYs(settings);
  const stages = getStagePositions(settings);
  const scaleX = context.canvas.width / settings.width;
  const scaleY = context.canvas.height / settings.height;
  context.save();
  context.scale(scaleX, scaleY);
  context.clearRect(0, 0, settings.width, settings.height);

  if (settings.includeBackground) {
    context.fillStyle = settings.background;
    context.fillRect(0, 0, settings.width, settings.height);
  }

  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = settings.lineWidth * 0.72;
  for (const fiber of scene.fibers) {
    context.strokeStyle = settings.palette[fiber.colorIndex]!;
    context.globalAlpha = 0.27;
    tracePolyline(context, getFiberPoints(settings, fiber));
  }

  if (settings.glow > 0) {
    context.lineWidth = settings.lineWidth * (4 + settings.glow * 7);
    context.globalAlpha = settings.glow * 0.045;
    for (let channelIndex = 0; channelIndex < channelYs.length; channelIndex += 1) {
      context.strokeStyle = settings.palette[channelIndex % settings.palette.length]!;
      context.beginPath();
      context.moveTo(stages.pipelineStartX, channelYs[channelIndex]!);
      context.lineTo(stages.branchOriginX, channelYs[channelIndex]!);
      context.stroke();
    }
    for (const branch of scene.branches) {
      const geometry = getBranchGeometry(settings, branch);
      context.strokeStyle = settings.palette[branch.colorIndex]!;
      context.beginPath();
      context.moveTo(geometry.start.x, geometry.start.y);
      context.bezierCurveTo(
        geometry.c1.x,
        geometry.c1.y,
        geometry.c2.x,
        geometry.c2.y,
        geometry.end.x,
        geometry.end.y,
      );
      context.stroke();
    }
  }

  context.lineWidth = settings.lineWidth;
  context.globalAlpha = 0.58;
  for (let channelIndex = 0; channelIndex < channelYs.length; channelIndex += 1) {
    context.strokeStyle = settings.palette[channelIndex % settings.palette.length]!;
    context.beginPath();
    context.moveTo(stages.pipelineStartX, channelYs[channelIndex]!);
    context.lineTo(stages.branchOriginX, channelYs[channelIndex]!);
    context.stroke();
    context.fillStyle = context.strokeStyle;
    context.beginPath();
    context.arc(stages.pipelineStartX, channelYs[channelIndex]!, settings.lineWidth * 2.7, 0, TAU);
    context.fill();
  }

  for (const branch of scene.branches) {
    const geometry = getBranchGeometry(settings, branch);
    context.strokeStyle = settings.palette[branch.colorIndex]!;
    context.globalAlpha = 0.48;
    context.beginPath();
    context.moveTo(geometry.start.x, geometry.start.y);
    context.bezierCurveTo(
      geometry.c1.x,
      geometry.c1.y,
      geometry.c2.x,
      geometry.c2.y,
      geometry.end.x,
      geometry.end.y,
    );
    context.stroke();
    context.fillStyle = context.strokeStyle;
    context.globalAlpha = 0.72;
    context.beginPath();
    context.arc(geometry.end.x, geometry.end.y, settings.lineWidth * 1.65, 0, TAU);
    context.fill();
  }

  for (const particle of scene.particles) {
    const point = getParticleState(settings, particle);
    if (point.trailOpacity > 0) {
      context.strokeStyle = point.color;
      context.lineWidth = Math.max(0.5, point.radius * 0.42);
      context.globalAlpha = point.trailOpacity;
      context.beginPath();
      context.moveTo(point.trailStartX, point.y);
      context.lineTo(point.x, point.y);
      context.stroke();
    }
    context.fillStyle = point.color;
    context.globalAlpha = point.opacity;
    context.beginPath();
    context.arc(point.x, point.y, point.radius, 0, TAU);
    context.fill();
  }

  context.restore();
}
